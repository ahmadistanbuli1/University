import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useAffairsTuitionStudentsQuery,
  useCollegesQuery,
} from '../api/hooks.js';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';
import { Alert } from '../components/ui/Alert.js';
import { Card } from '../components/ui/Card.js';
import { DataTable } from '../components/ui/DataTable.js';
import { Field } from '../components/ui/Field.js';
import { Input } from '../components/ui/Input.js';
import { LoadingState } from '../components/ui/LoadingState.js';
import { PageHeader } from '../components/ui/PageHeader.js';
import { Pagination } from '../components/ui/Pagination.js';
import { Select } from '../components/ui/Select.js';
import { StatusBadge } from '../components/ui/StatusBadge.js';

function tuitionStatusText(
  status: 'PENDING' | 'PARTIAL' | 'PAID' | 'MISSING',
  t: (key: string) => string
) {
  if (status === 'MISSING') return t('affairs.tuitionMissing');
  if (status === 'PAID') return t('affairs.tuitionPaid');
  if (status === 'PARTIAL') return t('affairs.tuitionPartial');
  return t('affairs.tuitionUnpaid');
}

export function AffairsTuitionPage() {
  const { t } = useTranslation('nav');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [collegeId, setCollegeId] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim(), 400);

  const { data: colleges } = useCollegesQuery();
  const { data, isLoading, isError } = useAffairsTuitionStudentsQuery({
    page,
    search: debouncedSearch || undefined,
    collegeId: collegeId || undefined,
  });

  if (isLoading && !data) return <LoadingState />;
  if (isError && !data) return <Alert variant="error">{t('messages.loadError')}</Alert>;

  const rows = data?.items ?? [];
  const total = data?.total ?? 0;
  const pageSize = data?.pageSize ?? 20;

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title={t('headings.affairsTuition')}
        description={t('messages.affairsTuitionLead')}
      />

      <Card className="flex flex-wrap gap-3">
        <Field label={t('labels.search')} className="min-w-[12rem] flex-1">
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={t('labels.searchStudentHint')}
          />
        </Field>
        <Field label={t('profile.college')}>
          <Select
            value={collegeId}
            onChange={(e) => {
              setCollegeId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">{t('labels.allColleges')}</option>
            {colleges?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
      </Card>

      <DataTable
        rows={rows}
        rowKey={(r) => r.id}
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
            key: 'college',
            header: t('profile.college'),
            render: (r) => r.department.college.name,
          },
          {
            key: 'department',
            header: t('labels.department'),
            render: (r) => r.department.name,
          },
          {
            key: 'year',
            header: t('labels.academicYear'),
            render: (r) => r.academicYear,
          },
          {
            key: 'sem1',
            header: t('affairs.tuitionSemester1'),
            render: (r) => (
              <StatusBadge status={r.tuition.semester1.status === 'MISSING' ? 'PENDING' : r.tuition.semester1.status}>
                {tuitionStatusText(r.tuition.semester1.status, t)}
              </StatusBadge>
            ),
          },
          {
            key: 'sem2',
            header: t('affairs.tuitionSemester2'),
            render: (r) => (
              <StatusBadge status={r.tuition.semester2.status === 'MISSING' ? 'PENDING' : r.tuition.semester2.status}>
                {tuitionStatusText(r.tuition.semester2.status, t)}
              </StatusBadge>
            ),
          },
          {
            key: 'overall',
            header: t('labels.status'),
            render: (r) => (
              <StatusBadge status={r.tuition.overallStatus}>
                {tuitionStatusText(r.tuition.overallStatus, t)}
              </StatusBadge>
            ),
          },
        ]}
      />

      {data ? (
        <Pagination
          page={page}
          pageSize={pageSize}
          total={total}
          onPageChange={setPage}
          summary={
            <>
              {t('labels.page')} {page}
            </>
          }
        />
      ) : null}
    </section>
  );
}
