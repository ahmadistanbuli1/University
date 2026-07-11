import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  useAffairsPasswordResetsQuery,
  useReviewPasswordResetMutation,
} from '../api/hooks.js';
import { Alert } from '../components/ui/Alert.js';
import { Button } from '../components/ui/Button.js';
import { Card } from '../components/ui/Card.js';
import { Field } from '../components/ui/Field.js';
import { LoadingState } from '../components/ui/LoadingState.js';
import { PageHeader } from '../components/ui/PageHeader.js';
import { StatusBadge } from '../components/ui/StatusBadge.js';
import { Textarea } from '../components/ui/Textarea.js';

type ResetRow = {
  id: string;
  status: string;
  note?: string | null;
  submittedAt: string;
  user?: {
    name?: string;
    email?: string;
    studentProfile?: { department?: { name?: string }; academicNumber?: string };
  };
};

export function AffairsPasswordResetsPage() {
  const { t } = useTranslation('nav');
  const { data, isLoading, isError } = useAffairsPasswordResetsQuery();
  const review = useReviewPasswordResetMutation();
  const [rejectionDraft, setRejectionDraft] = useState<Record<string, string>>({});
  const [approvedCodes, setApprovedCodes] = useState<Record<string, string>>({});

  if (isLoading) return <LoadingState />;
  if (isError || !data) return <Alert variant="error">{t('messages.loadError')}</Alert>;

  const pending = (data as ResetRow[]).filter((r) => r.status === 'PENDING');

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title={t('headings.affairsPasswordResets')}
        description={t('security.affairsPasswordResetsLead')}
      />

      {!pending.length ? (
        <Alert variant="info">{t('security.noPendingPasswordResets')}</Alert>
      ) : (
        pending.map((r) => (
          <Card key={r.id}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="m-0 font-semibold">{r.user?.name}</p>
                <p className="m-0 text-sm text-zinc-500">
                  {r.user?.email}
                  {r.user?.studentProfile?.department?.name
                    ? ` · ${r.user.studentProfile.department.name}`
                    : ''}
                  {r.user?.studentProfile?.academicNumber
                    ? ` · ${r.user.studentProfile.academicNumber}`
                    : ''}
                </p>
              </div>
              <StatusBadge status={r.status} />
            </div>

            {r.note ? <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{r.note}</p> : null}

            <div className="mt-3 flex flex-wrap gap-3 text-sm">
              <a
                href={`/api/auth/password-reset/requests/${r.id}/photos/university`}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-brand no-underline hover:underline dark:text-brand-light"
              >
                {t('security.viewUniversityId')}
              </a>
              <a
                href={`/api/auth/password-reset/requests/${r.id}/photos/national`}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-brand no-underline hover:underline dark:text-brand-light"
              >
                {t('security.viewNationalId')}
              </a>
            </div>

            {approvedCodes[r.id] ? (
              <Alert variant="success" className="mt-4">
                <p className="m-0 text-sm font-semibold">{t('security.resetCodeForStudent')}</p>
                <p className="m-0 mt-1 font-mono text-lg tracking-widest">{approvedCodes[r.id]}</p>
                <p className="m-0 mt-2 text-xs opacity-90">{t('security.resetCodeShareHint')}</p>
              </Alert>
            ) : null}

            <Field label={t('security.rejectionReason')} className="mt-4">
              <Textarea
                rows={2}
                value={rejectionDraft[r.id] ?? ''}
                onChange={(e) =>
                  setRejectionDraft((prev) => ({ ...prev, [r.id]: e.target.value }))
                }
              />
            </Field>

            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                size="sm"
                disabled={review.isPending}
                onClick={() => {
                  review.mutate(
                    { id: r.id, status: 'APPROVED' },
                    {
                      onSuccess: (res) => {
                        const code = (res as { resetCode?: string | null }).resetCode;
                        if (code) {
                          setApprovedCodes((prev) => ({ ...prev, [r.id]: code }));
                        }
                        toast.success(t('security.passwordResetApproved'));
                      },
                      onError: () => toast.error(t('messages.loadError')),
                    }
                  );
                }}
              >
                {t('labels.approve')}
              </Button>
              <Button
                size="sm"
                variant="danger"
                disabled={review.isPending}
                onClick={() => {
                  review.mutate(
                    {
                      id: r.id,
                      status: 'REJECTED',
                      rejectionReason: rejectionDraft[r.id] || t('security.rejectionDefault'),
                    },
                    {
                      onSuccess: () => toast.success(t('security.passwordResetRejected')),
                      onError: () => toast.error(t('messages.loadError')),
                    }
                  );
                }}
              >
                {t('labels.reject')}
              </Button>
            </div>
          </Card>
        ))
      )}
    </section>
  );
}
