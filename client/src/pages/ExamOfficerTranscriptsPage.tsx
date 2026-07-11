import { useState } from 'react';
import { FileOutput } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  useExamOfficerTranscriptHistoryQuery,
  useExamOfficerTranscriptsQuery,
  useFulfillTranscriptMutation,
} from '../api/hooks.js';
import { ExamOfficerHistoryTable } from '../components/exam-officer/ExamOfficerHistoryTable.js';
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
  const { data, isLoading, isError } = useExamOfficerTranscriptsQuery();
  const history = useExamOfficerTranscriptHistoryQuery(historyPage);
  const fulfill = useFulfillTranscriptMutation();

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
                    onClick={() =>
                      fulfill.mutate(r.id, {
                        onSuccess: () => toast.success(t('messages.transcriptDelivered')),
                        onError: (err: unknown) => {
                          const msg =
                            err &&
                            typeof err === 'object' &&
                            'response' in err &&
                            (err as { response?: { data?: { message?: string } } }).response?.data
                              ?.message;
                          toast.error(typeof msg === 'string' ? msg : t('messages.loadError'));
                        },
                      })
                    }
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
    </section>
  );
}
