import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMeQuery } from '../api/hooks.js';
import { Alert } from '../components/ui/Alert.js';
import { Card } from '../components/ui/Card.js';
import { DataTable } from '../components/ui/DataTable.js';
import { Field } from '../components/ui/Field.js';
import { Input } from '../components/ui/Input.js';
import { LoadingState } from '../components/ui/LoadingState.js';
import { PageHeader } from '../components/ui/PageHeader.js';
import { Pagination } from '../components/ui/Pagination.js';
import { Select } from '../components/ui/Select.js';
import { getDepartmentLabel } from '../lib/department-labels.js';
import { formatStudyTermLabel, resolveStudyTerm } from '../lib/study-term.js';

const PAGE_SIZE = 10;

type Fc = {
  id: string;
  semester: string;
  academicYear: string;
  course?: {
    name?: string;
    code?: string;
    department?: { name?: string; code?: string };
  };
};

type DeptOption = { code: string; name: string };

export function FacultyClassesPage() {
  const { t, i18n } = useTranslation('nav');
  const lang = i18n.language;
  const { data, isLoading, isError } = useMeQuery();

  const [search, setSearch] = useState('');
  const [departmentCode, setDepartmentCode] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [term, setTerm] = useState('');
  const [page, setPage] = useState(1);

  const rows = useMemo(
    () => (Array.isArray(data?.facultyCourses) ? (data.facultyCourses as Fc[]) : []),
    [data?.facultyCourses]
  );

  const departments = useMemo(() => {
    const map = new Map<string, DeptOption>();
    for (const r of rows) {
      const code = r.course?.department?.code?.trim();
      const name = r.course?.department?.name?.trim();
      if (!code || !name) continue;
      if (!map.has(code)) map.set(code, { code, name });
    }
    return [...map.values()].sort((a, b) =>
      getDepartmentLabel(a, lang).localeCompare(getDepartmentLabel(b, lang), lang)
    );
  }, [rows, lang]);

  const years = useMemo(
    () =>
      [...new Set(rows.map((r) => r.academicYear).filter(Boolean))].sort((a, b) =>
        b.localeCompare(a)
      ),
    [rows]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (departmentCode && r.course?.department?.code !== departmentCode) return false;
      if (academicYear && r.academicYear !== academicYear) return false;
      if (term) {
        const resolved = resolveStudyTerm(r.semester, r.course?.code);
        if (resolved !== term) return false;
      }
      if (!q) return true;
      const hay = `${r.course?.name ?? ''} ${r.course?.code ?? ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [rows, search, departmentCode, academicYear, term]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  if (isLoading) return <LoadingState />;
  if (isError || !data) return <Alert variant="error">{t('messages.loadError')}</Alert>;

  return (
    <section className="flex flex-col gap-6">
      <PageHeader title={t('headings.facultyCourses')} description={t('faculty.coursesLead')} />

      <Card className="flex flex-wrap items-end gap-3">
        <Field label={t('labels.search')} className="min-w-[14rem] flex-1">
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={t('faculty.courseSearchPlaceholder')}
          />
        </Field>
        <Field label={t('labels.department')} className="min-w-[12rem]">
          <Select
            value={departmentCode}
            onChange={(e) => {
              setDepartmentCode(e.target.value);
              setPage(1);
            }}
          >
            <option value="">{t('labels.allDepartments')}</option>
            {departments.map((d) => (
              <option key={d.code} value={d.code}>
                {getDepartmentLabel(d, lang)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t('labels.academicYear')} className="min-w-[10rem]">
          <Select
            value={academicYear}
            onChange={(e) => {
              setAcademicYear(e.target.value);
              setPage(1);
            }}
          >
            <option value="">{t('faculty.allAcademicYears')}</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t('labels.semester')} className="min-w-[10rem]">
          <Select
            value={term}
            onChange={(e) => {
              setTerm(e.target.value);
              setPage(1);
            }}
          >
            <option value="">{t('faculty.allTerms')}</option>
            <option value="FIRST">{t('studyPlan.termFirst')}</option>
            <option value="SECOND">{t('studyPlan.termSecond')}</option>
          </Select>
        </Field>
      </Card>

      <p className="m-0 text-sm text-zinc-600 dark:text-zinc-400">
        {t('faculty.coursesFilteredCount', { count: total, total: rows.length })}
      </p>

      <DataTable<Fc>
        rowKey={(r) => r.id}
        emptyMessage={t('faculty.noCoursesAssigned')}
        columns={[
          {
            key: 'num',
            header: '#',
            render: (r) => (safePage - 1) * PAGE_SIZE + paged.indexOf(r) + 1,
          },
          { key: 'n', header: t('labels.title'), render: (r) => r.course?.name ?? '—' },
          { key: 'c', header: t('labels.courseCode'), render: (r) => r.course?.code ?? '—' },
          {
            key: 'd',
            header: t('labels.department'),
            render: (r) =>
              r.course?.department?.code && r.course?.department?.name
                ? getDepartmentLabel(
                    { code: r.course.department.code, name: r.course.department.name },
                    lang
                  )
                : (r.course?.department?.name ?? '—'),
          },
          {
            key: 's',
            header: t('labels.semester'),
            render: (r) => formatStudyTermLabel(r.semester, t, r.course?.code),
          },
          { key: 'y', header: t('labels.academicYear'), render: (r) => r.academicYear },
        ]}
        rows={paged}
      />

      {total > PAGE_SIZE ? (
        <Pagination
          page={safePage}
          pageSize={PAGE_SIZE}
          total={total}
          onPageChange={setPage}
          summary={
            <>
              {t('labels.page')} {safePage} · {t('faculty.coursesFilteredCount', {
                count: total,
                total: rows.length,
              })}
            </>
          }
        />
      ) : null}
    </section>
  );
}
