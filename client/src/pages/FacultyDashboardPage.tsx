import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useMeQuery } from '../api/hooks.js';
import { Alert } from '../components/ui/Alert.js';
import { Card } from '../components/ui/Card.js';
import { LoadingState } from '../components/ui/LoadingState.js';
import { PageHeader } from '../components/ui/PageHeader.js';
import { cn } from '../lib/cn.js';
import { getDepartmentLabel } from '../lib/department-labels.js';

type FacultyCourse = {
  id: string;
  semester: string;
  academicYear: string;
  course?: {
    name?: string;
    code?: string;
    department?: { name?: string; code?: string };
  };
};

type MeData = {
  name?: string;
  email?: string;
  role?: string;
  facultyCourses?: FacultyCourse[];
};

function ProfileStat({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-zinc-200/80 bg-zinc-50/80 px-4 py-3 dark:border-white/10 dark:bg-white/5',
        className
      )}
    >
      <p className="m-0 text-xs font-medium text-zinc-500 dark:text-zinc-400">{label}</p>
      <p className="m-0 mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-50">{value}</p>
    </div>
  );
}

export function FacultyDashboardPage() {
  const { t, i18n } = useTranslation('nav');
  const lang = i18n.language;
  const isRtl = i18n.dir() === 'rtl';
  const { data, isLoading, isError } = useMeQuery();

  if (isLoading) return <LoadingState />;
  if (isError || !data) return <Alert variant="error">{t('messages.loadError')}</Alert>;

  const me = data as MeData;
  const name = me.name ?? '—';
  const email = me.email ?? '—';
  const role = me.role ?? '—';
  const initial = name.trim().charAt(0).toUpperCase() || '?';
  const courses = Array.isArray(me.facultyCourses) ? me.facultyCourses : [];

  const colleges = [
    ...new Map(
      courses
        .map((c) => c.course?.department)
        .filter((d): d is { name: string; code: string } => Boolean(d?.code && d?.name))
        .map((d) => [d.code, d] as const)
    ).values(),
  ];

  const collegeLabels =
    colleges.length > 0
      ? colleges.map((d) => getDepartmentLabel(d, lang)).join(' · ')
      : '—';

  const years = [...new Set(courses.map((c) => c.academicYear).filter(Boolean))].sort((a, b) =>
    b.localeCompare(a)
  );

  return (
    <section className="flex flex-col gap-6">
      <PageHeader title={t('headings.facultyProfile')} description={t('faculty.profileLead')} />

      <Card className="overflow-hidden p-0">
        <div className="bg-gradient-to-br from-brand/90 via-brand to-brand-dark px-6 py-6 text-white">
          <div className="flex flex-wrap items-center gap-4">
            <span
              className="grid size-16 shrink-0 place-items-center rounded-2xl bg-white/20 text-2xl font-black ring-2 ring-white/30 backdrop-blur-sm"
              aria-hidden
            >
              {initial}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="m-0 text-xl font-bold tracking-tight">{name}</h2>
              <p className="m-0 mt-1 text-sm text-white/80">{email}</p>
              <p className="m-0 mt-2 inline-flex rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold">
                {role}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 p-6">
          <h3 className="m-0 text-sm font-bold uppercase tracking-wide text-brand dark:text-brand-light">
            {t('faculty.teachingSummary')}
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <ProfileStat
              label={t('faculty.assignedCoursesCount')}
              value={String(courses.length)}
            />
            <ProfileStat
              label={t('faculty.departmentsCount')}
              value={String(colleges.length)}
            />
            <ProfileStat
              label={t('labels.academicYear')}
              value={years.length > 0 ? years.join(' · ') : '—'}
            />
            <ProfileStat
              label={t('faculty.collegesTaught')}
              value={collegeLabels}
              className="sm:col-span-2 lg:col-span-3"
            />
          </div>
          <Link
            to="/faculty/classes"
            className="inline-flex w-fit items-center gap-1.5 rounded-xl bg-brand/5 px-4 py-2.5 text-sm font-semibold text-brand-dark transition hover:bg-brand/10 dark:bg-brand/15 dark:text-brand-light dark:hover:bg-brand/25"
          >
            {t('faculty.viewAssignedCourses')}
            {isRtl ? (
              <ChevronLeft className="size-4 shrink-0" aria-hidden />
            ) : (
              <ChevronRight className="size-4 shrink-0" aria-hidden />
            )}
          </Link>
        </div>
      </Card>
    </section>
  );
}
