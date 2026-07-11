import { useTranslation } from 'react-i18next';
import { Card } from '../ui/Card.js';
import { DataTable } from '../ui/DataTable.js';
import { LoadingState } from '../ui/LoadingState.js';
import { Pagination } from '../ui/Pagination.js';

export type ExamOfficerHistoryRow = {
  id: string;
  action: string;
  createdAt: string;
  subject: string;
  detail?: string | null;
};

type ExamOfficerHistoryTableProps = {
  title: string;
  emptyMessage: string;
  rows: ExamOfficerHistoryRow[];
  isLoading: boolean;
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
};

export function ExamOfficerHistoryTable({
  title,
  emptyMessage,
  rows,
  isLoading,
  page,
  pageSize,
  total,
  onPageChange,
}: ExamOfficerHistoryTableProps) {
  const { t } = useTranslation('nav');

  return (
    <Card className="p-5">
      <h2 className="m-0 mb-4 text-sm font-extrabold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
        {title}
      </h2>
      {isLoading && !rows.length ? (
        <LoadingState />
      ) : (
        <>
          <DataTable<ExamOfficerHistoryRow>
            rowKey={(r) => r.id}
            emptyMessage={emptyMessage}
            columns={[
              {
                key: 'at',
                header: t('labels.at'),
                render: (r) => new Date(r.createdAt).toLocaleString(),
              },
              {
                key: 'action',
                header: t('labels.action'),
                render: (r) => t(`activityLog.actions.${r.action}`, { defaultValue: r.action }),
              },
              {
                key: 'subject',
                header: t('examOfficer.historySubject'),
                render: (r) => r.subject,
              },
              {
                key: 'detail',
                header: t('labels.details'),
                render: (r) => (
                  <span className="text-xs text-zinc-600 dark:text-zinc-400">{r.detail ?? '—'}</span>
                ),
              },
            ]}
            rows={rows}
          />
          {total > 0 ? (
            <Pagination
              page={page}
              pageSize={pageSize}
              total={total}
              onPageChange={onPageChange}
              summary={
                <>
                  {t('labels.page')} {page}
                </>
              }
            />
          ) : null}
        </>
      )}
    </Card>
  );
}
