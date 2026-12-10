import { ClipboardList, FileBadge, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  useExamOfficerTranscriptsQuery,
  useGradeSubmissionQueueQuery,
} from '../api/hooks.js';
import { Card } from '../components/ui/Card.js';
import { LoadingState } from '../components/ui/LoadingState.js';
import { PageHeader } from '../components/ui/PageHeader.js';
import { StatCard } from '../components/ui/StatCard.js';

export function ExamOfficerDashboardPage() {
  const { t } = useTranslation('nav');
  const transcripts = useExamOfficerTranscriptsQuery();
  const grades = useGradeSubmissionQueueQuery();

  if (transcripts.isLoading || grades.isLoading) return <LoadingState />;

  const transcriptQueue = (transcripts.data ?? []) as unknown[];
  const gradeQueue = (grades.data ?? []) as unknown[];

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title={t('headings.examOfficerDashboard')}
        description={t('examOfficer.dashboardLead')}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          title={t('examOfficer.pendingGeneration')}
          value={transcriptQueue.length}
          icon={FileBadge}
          tone="brand"
        />
        <StatCard
          title={t('examOfficer.pendingGrades')}
          value={gradeQueue.length}
          icon={ClipboardList}
          tone="violet"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="flex h-full flex-col gap-3">
          <p className="m-0 text-sm text-zinc-600 dark:text-zinc-300">
            {t('examOfficer.dashboardHint')}
          </p>
          <Link
            to="/exam-officer/transcripts"
            className="mt-auto inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-brand to-brand-light px-4 py-2 text-sm font-semibold text-white shadow-md"
          >
            {t('examOfficer.openTranscripts')}
          </Link>
        </Card>
        <Card className="flex h-full flex-col gap-3">
          <p className="m-0 text-sm text-zinc-600 dark:text-zinc-300">
            {t('gradeSubmissions.examOfficerLead')}
          </p>
          <Link
            to="/exam-officer/grades"
            className="mt-auto inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-brand to-brand-light px-4 py-2 text-sm font-semibold text-white shadow-md"
          >
            {t('examOfficer.openGrades')}
          </Link>
        </Card>
        <Card className="flex h-full flex-col gap-3">
          <p className="m-0 flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
            <Users className="h-4 w-4 shrink-0" aria-hidden />
            {t('examOfficer.studentsLead')}
          </p>
          <Link
            to="/exam-officer/students"
            className="mt-auto inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-brand to-brand-light px-4 py-2 text-sm font-semibold text-white shadow-md"
          >
            {t('examOfficer.openStudents')}
          </Link>
        </Card>
      </div>
    </section>
  );
}
