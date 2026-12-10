import { describe, expect, it } from 'vitest';
import {
  annualPromotionDecision,
  averageCourseTotals,
  classifyYearCourseOutcome,
  courseTotalScore,
  firstSemesterOfStudyYear,
  isCourseReachable,
  studyYearFromSemester,
  summarizeYearCourseOutcomes,
  termFromSemester,
} from './study-plan.js';

describe('studyYearFromSemester', () => {
  it('maps semesters to study years', () => {
    expect(studyYearFromSemester(1)).toBe(1);
    expect(studyYearFromSemester(2)).toBe(1);
    expect(studyYearFromSemester(7)).toBe(4);
    expect(studyYearFromSemester(10)).toBe(5);
  });
});

describe('termFromSemester', () => {
  it('maps odd semesters to FIRST', () => {
    expect(termFromSemester(1)).toBe('FIRST');
    expect(termFromSemester(7)).toBe('FIRST');
  });
  it('maps even semesters to SECOND', () => {
    expect(termFromSemester(2)).toBe('SECOND');
    expect(termFromSemester(8)).toBe('SECOND');
  });
});

describe('isCourseReachable', () => {
  it('allows past years', () => {
    expect(isCourseReachable(7, 3, 'SECOND')).toBe(true);
  });
  it('blocks future years', () => {
    expect(isCourseReachable(7, 5, 'FIRST')).toBe(false);
  });
  it('allows current year up to current term', () => {
    expect(isCourseReachable(7, 4, 'FIRST')).toBe(true);
    expect(isCourseReachable(7, 4, 'SECOND')).toBe(false);
  });
});

describe('courseTotalScore', () => {
  it('sums practical and theory', () => {
    expect(courseTotalScore(35, 54)).toBe(89);
  });
});

describe('averageCourseTotals', () => {
  it('returns null for empty', () => {
    expect(averageCourseTotals([])).toBeNull();
  });
  it('averages totals', () => {
    expect(averageCourseTotals([80, 90])).toBe(85);
  });
});

describe('firstSemesterOfStudyYear', () => {
  it('maps years to the first semester index', () => {
    expect(firstSemesterOfStudyYear(1)).toBe(1);
    expect(firstSemesterOfStudyYear(2)).toBe(3);
    expect(firstSemesterOfStudyYear(3)).toBe(5);
  });
});

describe('classifyYearCourseOutcome', () => {
  it('marks missing scores as incomplete', () => {
    expect(classifyYearCourseOutcome(null, 50)).toBe('incomplete');
    expect(classifyYearCourseOutcome(20, null)).toBe('incomplete');
  });
  it('fails when practical is below 16', () => {
    expect(classifyYearCourseOutcome(15, 60)).toBe('failed');
  });
  it('fails when published total is below 58', () => {
    expect(classifyYearCourseOutcome(16, 40)).toBe('failed');
  });
  it('passes 58–59 after assistance to 60', () => {
    expect(classifyYearCourseOutcome(20, 38)).toBe('passed');
  });
});

describe('annualPromotionDecision', () => {
  it('promotes when failed courses are fewer than 5', () => {
    expect(
      annualPromotionDecision({
        failedCount: 4,
        incompleteCount: 0,
        studyYear: 1,
        maxStudyYears: 4,
        yearCourseCount: 10,
      })
    ).toBe('PROMOTE');
  });
  it('keeps the student when 5 courses failed', () => {
    expect(
      annualPromotionDecision({
        failedCount: 5,
        incompleteCount: 0,
        studyYear: 1,
        maxStudyYears: 4,
        yearCourseCount: 10,
      })
    ).toBe('STAY_FAILED');
  });
  it('blocks when any year course is incomplete', () => {
    expect(
      annualPromotionDecision({
        failedCount: 0,
        incompleteCount: 1,
        studyYear: 1,
        maxStudyYears: 4,
        yearCourseCount: 10,
      })
    ).toBe('INCOMPLETE');
  });
});

describe('summarizeYearCourseOutcomes', () => {
  it('counts passed, failed, and incomplete', () => {
    expect(summarizeYearCourseOutcomes(['passed', 'failed', 'incomplete', 'failed'])).toEqual({
      passedCount: 1,
      failedCount: 2,
      incompleteCount: 1,
    });
  });
});
