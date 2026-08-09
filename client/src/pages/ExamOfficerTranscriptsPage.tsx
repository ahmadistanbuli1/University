import { useState } from 'react';
import { FileOutput, Languages } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  useExamOfficerTranscriptHistoryQuery,
  useExamOfficerTranscriptsQuery,
  useFulfillTranscriptMutation,
} from '../api/hooks.js';
import { ExamOfficerHistoryTable } from '../components/exam-officer/ExamOfficerHistoryTable.js';
import { MotionDialog } from '../components/motion/MotionDialog.js';
import { ActionStack } from '../components/ui/ActionGroup.js';
import { Alert } from '../components/ui/Alert.js';
import { Button } from '../components/ui/Button.js';
import { DataTable } from '../components/ui/DataTable.js';
import { LoadingState } from '../components/ui/LoadingState.js';
import { PageHeader } from '../components/ui/PageHeader.js';
import { StatusBadge } from '../components/ui/StatusBadge.js';
import { transcriptStatusLabel } from '../lib/transcript-status.js';

type Tr = {
  id: string;
  status: string;
  requestedAt: string;
  affairsReviewedAt?: string | null;
  student?: { user?: { name?: string; email?: string } };
};

export function ExamOfficerTranscriptsPage() {
  const { t } = useTranslation('nav');
  const [historyPage, setHistoryPage] = useState(1);
  const [generateTarget, setGenerateTarget] = useState<Tr | null>(null);
  const { data, isLoading, isError } = useExamOfficerTranscriptsQuery();
  const history = useExamOfficerTranscriptHistoryQuery(historyPage);
  const fulfill = useFulfillTranscriptMutation();

  const runGenerate = (language: 'ar' | 'en') => {
    if (!generateTarget) return;
    fulfill.mutate(
      { id: generateTarget.id, language },
      {
        onSuccess: () => {
          toast.success(t('messages.transcriptDelivered'));
          setGenerateTarget(null);
        },
        onError: (err: unknown) => {
          const msg =
            err &&
            typeof err === 'object' &&
            'response' in err &&
            (err as { response?: { data?: { message?: string } } }).response?.data?.message;
          toast.error(typeof msg === 'string' ? msg : t('messages.loadError'));
        },
      }
    );
  };

  if (isLoading) return <LoadingState />;
  if (isError) return <Alert variant="error">{t('messages.loadError')}</Alert>;

  const rows = (data ?? []) as Tr[];
  const historyRows =
    history.data?.items.map((item) => ({
      id: item.id,
      action: item.action,
      createdAt: item.createdAt,
      subject: `${item.studentName} · ${item.studentEmail}`,
      detail: transcriptStatusLabel(item.status, t),
    })) ?? [];

  return (
    <section className="flex flex-col gap-8">
      <PageHeader
        title={t('headings.examOfficerTranscripts')}
        description={t('transcripts.examOfficerLead')}
        icon={FileOutput}
      />
      {rows.length === 0 ? (
        <Alert variant="info">{t('transcripts.examOfficerEmpty')}</Alert>
      ) : (
        <DataTable<Tr>
          rowKey={(r) => r.id}
          emptyMessage="—"
          columns={[
            {
              key: 'st',
              header: t('labels.status'),
              render: (r) => (
                <span title={r.status}>
                  <StatusBadge status={r.status} />
                  <span className="sr-only">{transcriptStatusLabel(r.status, t)}</span>
                </span>
              ),
            },
            { key: 'who', header: t('labels.fullName'), render: (r) => r.student?.user?.name ?? '—' },
            {
              key: 'email',
              header: t('labels.email'),
              render: (r) => r.student?.user?.email ?? '—',
            },
            {
              key: 'at',
              header: t('transcripts.affairsApprovedAt'),
              render: (r) =>
                r.affairsReviewedAt
                  ? new Date(r.affairsReviewedAt).toLocaleString()
                  : new Date(r.requestedAt).toLocaleString(),
            },
            {
              key: 'act',
              header: t('labels.action'),
              render: (r) => (
                <ActionStack>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    disabled={fulfill.isPending}
                    onClick={() => setGenerateTarget(r)}
                  >
                    {t('transcripts.generateAndDeliver')}
                  </Button>
                </ActionStack>
              ),
            },
          ]}
          rows={rows}
        />
      )}

      <ExamOfficerHistoryTable
        title={t('examOfficer.historyTitle')}
        emptyMessage={t('examOfficer.historyEmpty')}
        rows={historyRows}
        isLoading={history.isLoading}
        page={historyPage}
        pageSize={history.data?.pageSize ?? 15}
        total={history.data?.total ?? 0}
        onPageChange={setHistoryPage}
      />

      <MotionDialog
        open={generateTarget != null}
        onClose={() => {
          if (!fulfill.isPending) setGenerateTarget(null);
        }}
        title={t('transcripts.chooseLanguageTitle')}
        className="max-w-lg"
      >
        <div className="flex flex-col gap-5">
          <div className="flex items-start gap-3 rounded-xl bg-brand/5 px-4 py-3 ring-1 ring-brand/15 dark:bg-brand/10 dark:ring-brand/25">
            <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-brand/15 text-brand dark:bg-brand/25 dark:text-brand-light">
              <Languages className="size-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="m-0 text-sm font-semibold text-zinc-900 dark:text-white">
                {generateTarget?.student?.user?.name ?? '—'}
              </p>
              <p className="m-0 mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                {t('transcripts.chooseLanguageHint')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Button
              type="button"
              variant="primary"
              size="lg"
              className="min-h-[3.25rem] w-full"
              disabled={fulfill.isPending}
              onClick={() => runGenerate('ar')}
            >
              {t('transcripts.generateArabic')}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="lg"
              className="min-h-[3.25rem] w-full"
              disabled={fulfill.isPending}
              onClick={() => runGenerate('en')}
            >
              {t('transcripts.generateEnglish')}
            </Button>
          </div>

          <div className="flex justify-end">
            <Button
              type="button"
              variant="ghost"
              disabled={fulfill.isPending}
              onClick={() => setGenerateTarget(null)}
            >
              {t('labels.cancel')}
            </Button>
          </div>
        </div>
      </MotionDialog>
    </section>
  );
}
