import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ClipboardList } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  useExamOfficerStudentGradeBookQuery,
  useSaveExamOfficerStudentGradesMutation,
} from '../api/hooks.js';
import { MotionDialog } from '../components/motion/MotionDialog.js';
import { Alert } from '../components/ui/Alert.js';
import { Button } from '../components/ui/Button.js';
import { Card } from '../components/ui/Card.js';
import { Input } from '../components/ui/Input.js';
import { LoadingState } from '../components/ui/LoadingState.js';
import { PageHeader } from '../components/ui/PageHeader.js';
import { getDepartmentLabel, getStudyYearLabel } from '../lib/department-labels.js';
import { computePublishedTotal, isFailingTotal, PRACTICAL_MAX, THEORY_MAX } from '../lib/grade-rules.js';
import { cn } from '../lib/cn.js';

type DraftRow = {
  courseId: string;
  practical: string;
  theory: string;
};

function scoreKey(row: DraftRow) {
  return `${row.courseId}:${row.practical}:${row.theory}`;
}

function parseScore(raw: string): number | null {
  const t = raw.trim();
  if (t === '') return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

export function ExamOfficerStudentGradesPage() {
  const { studentId } = useParams<{ studentId: string }>();
  const { t, i18n } = useTranslation('nav');
  const lang = i18n.language;
  const { data, isLoading, isError } = useExamOfficerStudentGradeBookQuery(studentId);
  const save = useSaveExamOfficerStudentGradesMutation(studentId ?? '');
  const [draft, setDraft] = useState<Record<string, DraftRow>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (!data) return;
    const next: Record<string, DraftRow> = {};
    for (const block of data.terms) {
      for (const course of block.courses) {
        next[course.courseId] = {
          courseId: course.courseId,
          practical:
            course.practicalScore != null ? String(course.practicalScore) : '',
          theory: course.theoryScore != null ? String(course.theoryScore) : '',
        };
      }
    }
    setDraft(next);
  }, [data]);

  const dirty = useMemo(() => {
    if (!data) return false;
    const current = Object.values(draft)
      .map(scoreKey)
      .sort()
      .join('|');
    const base = data.terms
      .flatMap((b) => b.courses)
      .map((c) =>
        scoreKey({
          courseId: c.courseId,
          practical: c.practicalScore != null ? String(c.practicalScore) : '',
          theory: c.theoryScore != null ? String(c.theoryScore) : '',
        })
      )
      .sort()
      .join('|');
    return current !== base;
  }, [data, draft]);

  const updateField = (courseId: string, field: 'practical' | 'theory', value: string) => {
    setDraft((prev) => {
      const row = prev[courseId] ?? { courseId, practical: '', theory: '' };
      return { ...prev, [courseId]: { ...row, [field]: value } };
    });
  };

  const buildPayload = () => {
    const grades: Array<{ courseId: string; practicalScore: number; theoryScore: number }> = [];
    for (const row of Object.values(draft)) {
      const practical = parseScore(row.practical);
      const theory = parseScore(row.theory);
      if (practical == null && theory == null) continue;
      if (practical == null || theory == null) {
        return { error: t('examOfficer.gradesBothRequired') as string };
      }
      if (practical < 0 || practical > PRACTICAL_MAX) {
        return { error: t('examOfficer.practicalRangeError', { max: PRACTICAL_MAX }) as string };
      }
      if (theory < 0 || theory > THEORY_MAX) {
        return { error: t('examOfficer.theoryRangeError', { max: THEORY_MAX }) as string };
      }
      grades.push({ courseId: row.courseId, practicalScore: practical, theoryScore: theory });
    }
    if (grades.length === 0) {
      return { error: t('examOfficer.noGradesToSave') as string };
    }
    return { grades };
  };

  const handleConfirmSave = () => {
    if (!studentId) return;
    const payload = buildPayload();
    if ('error' in payload && payload.error) {
      toast.error(payload.error);
      setConfirmOpen(false);
      return;
    }
    if (!('grades' in payload) || !payload.grades) return;
    save.mutate(payload.grades, {
      onSuccess: () => {
        toast.success(t('examOfficer.gradesSaved'));
        setConfirmOpen(false);
      },
      onError: () => toast.error(t('messages.loadError')),
    });
  };

  if (!studentId) {
    return <Alert variant="error">{t('messages.loadError')}</Alert>;
  }

  if (isLoading && !data) {
    return <LoadingState />;
  }

  if (isError || !data) {
    return <Alert variant="error">{t('messages.loadError')}</Alert>;
  }

  const s = data.student;
  const termLabel = (term: 'FIRST' | 'SECOND') =>
    term === 'FIRST' ? t('studyPlan.termFirst') : t('studyPlan.termSecond');

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader
          title={t('examOfficer.studentGradesTitle')}
          description={t('examOfficer.studentGradesLead')}
        />
        <Link
          to="/exam-officer/students"
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline dark:text-brand-light"
        >
          <ArrowRight className="h-4 w-4 rotate-180 rtl:rotate-0" aria-hidden />
          {t('examOfficer.backToStudents')}
        </Link>
      </div>

      <Card className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <p className="m-0 text-xs font-medium text-zinc-500">{t('labels.fullName')}</p>
          <p className="m-0 text-sm font-semibold text-zinc-900 dark:text-zinc-50">{s.name}</p>
        </div>
        <div>
          <p className="m-0 text-xs font-medium text-zinc-500">{t('profile.academicNumber')}</p>
          <p className="m-0 font-mono text-sm text-zinc-900 dark:text-zinc-50">
            {s.academicNumber}
          </p>
        </div>
        <div>
          <p className="m-0 text-xs font-medium text-zinc-500">{t('labels.email')}</p>
          <p className="m-0 text-sm text-zinc-900 dark:text-zinc-50">{s.email}</p>
        </div>
        <div>
          <p className="m-0 text-xs font-medium text-zinc-500">{t('profile.college')}</p>
          <p className="m-0 text-sm text-zinc-900 dark:text-zinc-50">{s.college.name}</p>
        </div>
        <div>
          <p className="m-0 text-xs font-medium text-zinc-500">{t('labels.department')}</p>
          <p className="m-0 text-sm text-zinc-900 dark:text-zinc-50">
            {getDepartmentLabel(s.department, lang)}
          </p>
        </div>
        <div>
          <p className="m-0 text-xs font-medium text-zinc-500">{t('labels.studyYear')}</p>
          <p className="m-0 text-sm text-zinc-900 dark:text-zinc-50">
            {getStudyYearLabel(data.studyYear, lang)}
          </p>
        </div>
        <div>
          <p className="m-0 text-xs font-medium text-zinc-500">{t('labels.semester')}</p>
          <p className="m-0 text-sm text-zinc-900 dark:text-zinc-50">
            {termLabel(data.currentTerm)}
          </p>
        </div>
        <div>
          <p className="m-0 text-xs font-medium text-zinc-500">{t('labels.academicYear')}</p>
          <p className="m-0 text-sm text-zinc-900 dark:text-zinc-50">{s.academicYear}</p>
        </div>
        <div>
          <p className="m-0 text-xs font-medium text-zinc-500">{t('labels.status')}</p>
          <p className="m-0 text-sm text-zinc-900 dark:text-zinc-50">
            {s.isActive ? t('labels.active') : t('labels.inactive')}
          </p>
        </div>
      </Card>

      <Alert variant="info">{t('examOfficer.gradeRulesHint')}</Alert>

      {data.terms.map((block) => (
        <Card key={block.term} className="overflow-x-auto p-0">
          <div className="border-b border-zinc-200 px-4 py-3 dark:border-white/10">
            <h3 className="m-0 text-base font-bold text-zinc-900 dark:text-white">
              {termLabel(block.term)}
            </h3>
          </div>
          {block.courses.length === 0 ? (
            <p className="m-0 px-4 py-6 text-sm text-zinc-500">{t('examOfficer.noYearCourses')}</p>
          ) : (
            <table className="w-full min-w-[40rem] border-collapse text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-white/10 dark:bg-white/5">
                  <th className="px-3 py-2 text-start">{t('studyPlan.courseName')}</th>
                  <th className="px-3 py-2 text-start">{t('labels.courseCode')}</th>
                  <th className="px-3 py-2 text-start">
                    {t('studyPlan.practical', { max: PRACTICAL_MAX })}
                  </th>
                  <th className="px-3 py-2 text-start">
                    {t('studyPlan.theory', { max: THEORY_MAX })}
                  </th>
                  <th className="px-3 py-2 text-start">{t('studyPlan.total')}</th>
                </tr>
              </thead>
              <tbody>
                {block.courses.map((course) => {
                  const row = draft[course.courseId] ?? {
                    courseId: course.courseId,
                    practical: '',
                    theory: '',
                  };
                  const practical = parseScore(row.practical);
                  const theory = parseScore(row.theory);
                  const total =
                    practical != null && theory != null
                      ? computePublishedTotal(practical, theory).total
                      : null;

                  return (
                    <tr
                      key={course.courseId}
                      className="border-b border-zinc-100 dark:border-white/5"
                    >
                      <td className="px-3 py-2 font-medium text-zinc-900 dark:text-zinc-50">
                        {course.name}
                      </td>
                      <td className="px-3 py-2 font-mono text-xs text-zinc-600 dark:text-zinc-400">
                        {course.code}
                      </td>
                      <td className="px-3 py-2">
                        <Input
                          type="number"
                          min={0}
                          max={PRACTICAL_MAX}
                          step={0.5}
                          className="w-24"
                          value={row.practical}
                          onChange={(e) => updateField(course.courseId, 'practical', e.target.value)}
                        />
                      </td>
                      <td className="px-3 py-2">
                        <Input
                          type="number"
                          min={0}
                          max={THEORY_MAX}
                          step={0.5}
                          className="w-24"
                          value={row.theory}
                          onChange={(e) => updateField(course.courseId, 'theory', e.target.value)}
                        />
                      </td>
                      <td
                        className={cn(
                          'px-3 py-2 font-semibold tabular-nums',
                          total != null && isFailingTotal(total)
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-zinc-900 dark:text-zinc-50'
                        )}
                      >
                        {total != null ? total : '—'}
                        {total != null && isFailingTotal(total) ? (
                          <span className="ms-2 text-xs font-semibold">
                            ({t('studyPlan.courseFailed')})
                          </span>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </Card>
      ))}

      {dirty ? (
        <div className="sticky bottom-4 z-10 flex justify-end">
          <Button
            type="button"
            className="inline-flex items-center gap-2 shadow-lg"
            onClick={() => {
              const payload = buildPayload();
              if ('error' in payload && payload.error) {
                toast.error(payload.error);
                return;
              }
              setConfirmOpen(true);
            }}
            disabled={save.isPending}
          >
            <ClipboardList className="h-4 w-4" aria-hidden />
            {t('examOfficer.saveGradeChanges')}
          </Button>
        </div>
      ) : null}

      <MotionDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={t('examOfficer.confirmSaveGradesTitle')}
      >
        <p className="m-0 text-sm text-zinc-600 dark:text-zinc-300">
          {t('examOfficer.confirmSaveGradesBody', { name: s.name })}
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={() => setConfirmOpen(false)}>
            {t('labels.cancel')}
          </Button>
          <Button type="button" disabled={save.isPending} onClick={handleConfirmSave}>
            {save.isPending ? t('notifications.loading') : t('examOfficer.saveGradeChanges')}
          </Button>
        </div>
      </MotionDialog>
    </section>
  );
}
