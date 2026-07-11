import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  GraduationCap,
  Inbox,
  LayoutDashboard,
  LineChart as LineChartIcon,
  UserPlus,
  Users,
  type LucideIcon,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useManagerDashboardQuery } from '../api/hooks.js';
import { Alert } from '../components/ui/Alert.js';
import { Card } from '../components/ui/Card.js';
import { PageHeader } from '../components/ui/PageHeader.js';
import { Skeleton } from '../components/ui/Skeleton.js';
import { StatCard } from '../components/ui/StatCard.js';
import { useAppSelector } from '../hooks/redux.js';

const BRAND = { primary: '#025692', secondary: '#F4853C', light: '#0388BE' };

function ChartHeading({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span className="grid size-10 place-items-center rounded-xl bg-brand/10 text-brand dark:bg-brand/20 dark:text-brand-secondary">
        <Icon className="size-[1.2rem]" strokeWidth={1.75} aria-hidden />
      </span>
      <h2 className="text-sm font-extrabold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
        {children}
      </h2>
    </div>
  );
}

export function ManagerDashboardPage() {
  const { t } = useTranslation('nav');
  const { data, isLoading, isError } = useManagerDashboardQuery();
  const isDark = useAppSelector((s) => s.theme.mode === 'dark');
  const gridStroke = isDark ? '#3f3f46' : '#e5e7eb';
  const tickFill = isDark ? '#a1a1aa' : '#6b7280';
  const tooltipBg = isDark ? 'rgba(24,24,27,0.95)' : '#ffffff';
  const tooltipBorder = isDark ? '#3f3f46' : '#e5e7eb';

  if (isLoading) {
    return (
      <section className="flex flex-col gap-6">
        <Skeleton className="h-14 w-full max-w-md" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-[1.25rem]" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-80 rounded-2xl" />
          ))}
        </div>
      </section>
    );
  }
  if (isError || !data) return <Alert variant="error">{t('messages.loadError')}</Alert>;

  const collegeName = data.college?.name ?? '';

  return (
    <section className="flex flex-col gap-8">
      <PageHeader
        title={t('headings.managerDashboard')}
        description={
          collegeName
            ? t('manager.dashboardLead', { college: collegeName })
            : t('messages.managerWelcome')
        }
        icon={LayoutDashboard}
      />

      <p className="text-xs font-extrabold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
        {t('labels.adminOverview')}
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard title={t('manager.statsTotalStudents')} value={data.totalStudents} icon={Users} tone="brand" />
        <StatCard
          title={t('manager.statsRecentStudents')}
          value={data.recentlyRegistered}
          icon={UserPlus}
          tone="emerald"
          hint={t('manager.statsRecentHint')}
        />
        <StatCard
          title={t('manager.statsPendingRequests')}
          value={data.pendingRequests}
          icon={Inbox}
          tone="amber"
        />
      </div>

      <p className="text-xs font-extrabold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
        {t('manager.studentAnalytics')}
      </p>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-brand/10 p-5 dark:border-brand-light/15">
          <ChartHeading icon={GraduationCap}>{t('manager.chartStudentsByYear')}</ChartHeading>
          <div className="h-72 w-full">
            {data.studentsByStudyYear.length === 0 ? (
              <p className="m-0 text-sm text-zinc-500">{t('manager.noData')}</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.studentsByStudyYear.map((row) => ({
                    ...row,
                    label: t('affairs.studyYearShort', { year: row.studyYear }),
                  }))}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: tickFill }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: tickFill }} />
                  <Tooltip
                    formatter={(value) => [value, t('labels.students')]}
                    contentStyle={{
                      borderRadius: 14,
                      borderColor: tooltipBorder,
                      background: tooltipBg,
                      color: isDark ? '#f4f4f5' : '#111827',
                    }}
                  />
                  <Bar
                    dataKey="count"
                    fill={isDark ? BRAND.light : BRAND.secondary}
                    radius={[8, 8, 0, 0]}
                    maxBarSize={56}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
        <Card className="border-brand/10 p-5 dark:border-brand-light/15">
          <ChartHeading icon={LineChartIcon}>{t('manager.chartStudentRegistrations')}</ChartHeading>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.studentRegistrationsByDay} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: tickFill }}
                  tickFormatter={(v) => String(v).slice(5)}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: tickFill }} />
                <Tooltip
                  labelFormatter={(v) => String(v)}
                  formatter={(value) => [value, t('labels.students')]}
                  contentStyle={{
                    borderRadius: 14,
                    borderColor: tooltipBorder,
                    background: tooltipBg,
                    color: isDark ? '#f4f4f5' : '#111827',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke={isDark ? BRAND.secondary : BRAND.primary}
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: isDark ? BRAND.secondary : BRAND.primary }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </section>
  );
}
