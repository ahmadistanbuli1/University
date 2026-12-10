import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { isAxiosError } from 'axios';
import {
  useAffairsAnnualPromotionQuery,
  useApplyAnnualPromotionMutation,
  useCollegesQuery,
  type AnnualPromotionDecision,
  type AffairsAnnualPromotionRow,
} from '../api/hooks.js';
import { MotionDialog } from '../components/motion/MotionDialog.js';
import { Alert } from '../components/ui/Alert.js';
import { Button } from '../components/ui/Button.js';
import { Card } from '../components/ui/Card.js';
import { DataTable } from '../components/ui/DataTable.js';
import { Field } from '../components/ui/Field.js';
import { LoadingState } from '../components/ui/LoadingState.js';
import { PageHeader } from '../components/ui/PageHeader.js';
import { Select } from '../components/ui/Select.js';
import { StatusBadge } from '../components/ui/StatusBadge.js';
import {
  buildStudyYearOptions,
  getCollegeLabel,
  getStudyYearLabel,
} from '../lib/department-labels.js';

function decisionBadgeStatus(decision: AnnualPromotionDecision): string {
  if (decision === 'PROMOTE') return 'APPROVED';
  if (decision === 'STAY_FAILED') return 'REJECTED';
  if (decision === 'INCOMPLETE') return 'PENDING';
  return 'DRAFT';
}

export function AffairsAnnualPromotionPage() {
  const { t, i18n } = useTranslation('nav');
  const lang = i18n.language;
  const [collegeId, setCollegeId] = useState('');
  const [studyYear, setStudyYear] = useState<number | ''>('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { data: colleges } = useCollegesQuery();
  const filtersReady = Boolean(collegeId && studyYear);
  const { data, isLoading, isError, isFetching } = useAffairsAnnualPromotionQuery({
    collegeId,
    studyYear: studyYear || 1,
    enabled: filtersReady,
  });
  const apply = useApplyAnnualPromotionMutation();
  const yearOptions = useMemo(() => buildStudyYearOptions(5), []);

  const rows = data?.items ?? [];
  const promoteCount = rows.filter((r) => r.willPromote).length;
  const stayCount = rows.length - promoteCount;

  const blockedMessage = (() => {
    if (!data) return null;
    if (data.blockedReason === 'INCOMPLETE_GRADES') return t('affairs.applyBlockedIncomplete');
    if (data.blockedReason === 'MISSING_CURRICULUM') return t('affairs.applyBlockedCurriculum');
    if (data.blockedReason === 'NO_STUDENTS') return t('affairs.applyBlockedEmpty');
    return null;
  })();

  const decisionLabel = (decision: AnnualPromotionDecision) => {
    if (decision === 'PROMOTE') return t('affairs.promote');
    if (decision === 'STAY_FAILED') return t('affairs.stayFailed');
    if (decision === 'STAY_MAX_YEAR') return t('affairs.stayMaxYear');
    return t('affairs.incomplete');
  };

  const submitApply = () => {
    if (!collegeId || !studyYear || !data?.canApply) return;
    apply.mutate(
      { collegeId, studyYear },
      {
        onSuccess: (result) => {
          toast.success(
            t('affairs.applied', {
              promoted: result.promotedCount,
              stayed: result.stayedCount,
            })
          );
          setConfirmOpen(false);
        },
        onError: (err) => {
          const msg = isAxiosError(err)
            ? (err.response?.data as { error?: string; message?: string })?.error ??
              (err.response?.data as { message?: string })?.message
            : undefined;
          if (msg === 'Cannot apply until every year course is complete for all students') {
            toast.error(t('affairs.applyBlockedIncomplete'));
            return;
          }
          if (msg === 'Study plan courses are missing for this year') {
            toast.error(t('affairs.applyBlockedCurriculum'));
            return;
          }
          if (msg === 'No students in this college year') {
            toast.error(t('affairs.applyBlockedEmpty'));
            return;
          }
          toast.error(msg ?? t('messages.loadError'));
        },
      }
    );
  };

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title={t('headings.affairsAnnualPromotion')}
        description={t('messages.affairsAnnualPromotionLead')}
      />

      <Card className="flex flex-wrap gap-3">
        <Field label={t('profile.college')} className="min-w-[14rem]">
          <Select
            value={collegeId}
            onChange={(e) => {
              setCollegeId(e.target.value);
              setStudyYear('');
            }}
          >
            <option value="">{t('admin.selectCollege')}</option>
            {colleges?.map((c) => (
              <option key={c.id} value={c.id}>
                {getCollegeLabel(c.name, lang)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t('admin.studyYear')} className="min-w-[12rem]">
          <Select
            value={studyYear === '' ? '' : String(studyYear)}
            disabled={!collegeId}
            onChange={(e) => setStudyYear(e.target.value ? Number(e.target.value) : '')}
          >
            <option value="">{collegeId ? t('affairs.selectStudyYear') : t('admin.selectCollegeFirst')}</option>
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {getStudyYearLabel(y, lang)}
              </option>
            ))}
          </Select>
        </Field>
      </Card>

      {!filtersReady ? (
        <Alert variant="info">{t('affairs.pickCollegeYear')}</Alert>
      ) : isLoading && !data ? (
        <LoadingState />
      ) : isError && !data ? (
        <Alert variant="error">{t('messages.loadError')}</Alert>
      ) : (
        <>
          {blockedMessage ? (
            <Alert variant={data?.blockedReason === 'NO_STUDENTS' ? 'info' : 'error'}>
              {blockedMessage}
            </Alert>
          ) : null}
          {data?.canApply ? (
            <p className="m-0 text-sm text-zinc-600 dark:text-zinc-300">
              {t('affairs.eligibleCount', { count: promoteCount })} · {t('affairs.stayCount', { count: stayCount })}
            </p>
          ) : null}

          <div className="flex justify-end">
            <Button
              type="button"
              disabled={!data?.canApply || apply.isPending || isFetching}
              onClick={() => setConfirmOpen(true)}
            >
              {t('affairs.annualPromotionApply')}
            </Button>
          </div>

          <DataTable
            rows={rows}
            rowKey={(r: AffairsAnnualPromotionRow) => r.id}
            emptyMessage={t('affairs.noData')}
            columns={[
              {
                key: 'name',
                header: t('labels.fullName'),
                render: (r) => r.user.name,
              },
              {
                key: 'academicNumber',
                header: t('profile.academicNumber'),
                render: (r) => r.academicNumber,
              },
              {
                key: 'passed',
                header: t('affairs.passedCount'),
                render: (r) => String(r.passedCount),
              },
              {
                key: 'failed',
                header: t('affairs.failedCount'),
                render: (r) => String(r.failedCount),
              },
              {
                key: 'incomplete',
                header: t('affairs.incompleteCount'),
                render: (r) => String(r.incompleteCount),
              },
              {
                key: 'gpa',
                header: t('labels.gpa'),
                render: (r) => (r.gpa == null ? '—' : r.gpa.toFixed(2)),
              },
              {
                key: 'decision',
                header: t('affairs.decision'),
                render: (r) => (
                  <StatusBadge status={decisionBadgeStatus(r.decision)}>
                    {decisionLabel(r.decision)}
                  </StatusBadge>
                ),
              },
            ]}
          />
        </>
      )}

      <MotionDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={t('affairs.annualPromotionApply')}
      >
        <p className="text-sm text-zinc-600 dark:text-zinc-300">{t('affairs.applyConfirm')}</p>
        <div className="mt-4 flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={() => setConfirmOpen(false)}>
            {t('labels.cancel')}
          </Button>
          <Button type="button" disabled={apply.isPending} onClick={submitApply}>
            {t('affairs.annualPromotionApply')}
          </Button>
        </div>
      </MotionDialog>
    </section>
  );
}
