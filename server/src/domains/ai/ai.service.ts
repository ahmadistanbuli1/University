import type { PrismaClient } from '@prisma/client';
import type { Env } from '../../config.js';
import { AppError } from '../../utils/AppError.js';
import type { AcademicService } from '../academic/academic.service.js';
import { PASS_TOTAL_MIN } from '../academic/grade-rules.js';
import { geminiGenerateText } from './gemini-client.js';
import type {
  SummarizeNewsInput,
  SuggestAppealWordingInput,
  FaqChatInput,
  ExplainAcademicStandingInput,
} from './ai.schemas.js';
import { formatKnowledgeBaseForPrompt } from './faq-knowledge-base.js';
import {
  formatSiteKnowledgeForPrompt,
  loadDynamicSiteFacts,
  type SiteKnowledgeLanguage,
} from './site-knowledge.js';

const MAX_SUMMARY_LEN = 500;
const MAX_APPEAL_LEN = 1200;
const MAX_FAQ_ANSWER_LEN = 900;
const MAX_STANDING_LEN = 1200;

function buildSummarizePrompt(input: SummarizeNewsInput): string {
  const lang = input.language === 'en' ? 'English' : 'Arabic';
  const titleLine = input.title?.trim() ? `Title: ${input.title.trim()}\n` : '';
  return [
    `You are an assistant for a university news portal.`,
    `Write a concise news summary in ${lang}.`,
    `Rules:`,
    `- One or two short paragraphs maximum.`,
    `- Plain text only (no markdown, no bullet lists, no hashtags).`,
    `- Maximum ${MAX_SUMMARY_LEN} characters.`,
    `- Capture the main announcement only.`,
    `${titleLine}`,
    `Full article:`,
    input.content.trim(),
  ].join('\n');
}

function normalizeText(raw: string, maxLen: number): string {
  const cleaned = raw
    .replace(/^["'`]+|["'`]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trim()}…`;
}

function normalizeStandingText(raw: string): string {
  const cleaned = raw
    .replace(/^["'`]+|["'`]+$/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (cleaned.length <= MAX_STANDING_LEN) return cleaned;
  return `${cleaned.slice(0, MAX_STANDING_LEN - 1).trim()}…`;
}

function normalizeSummary(raw: string): string {
  return normalizeText(raw, MAX_SUMMARY_LEN);
}

function buildAppealWordingPrompt(input: SuggestAppealWordingInput): string {
  const lang = input.language === 'en' ? 'English' : 'Arabic';
  const courseLine = input.courseName?.trim()
    ? `Course / subject: ${input.courseName.trim()}\n`
    : '';
  return [
    `You are an assistant helping university students write formal grade appeal requests.`,
    `Rewrite the student's draft reason in ${lang} using a clear, respectful, formal academic tone.`,
    `Rules:`,
    `- Plain text only (no markdown, no bullet lists, no hashtags).`,
    `- Keep the same factual claims — do not invent grades, dates, or events.`,
    `- One short paragraph (2–5 sentences).`,
    `- Maximum ${MAX_APPEAL_LEN} characters.`,
    `- Suitable for submission to university administration.`,
    `${courseLine}`,
    `Student draft:`,
    input.reason.trim(),
  ].join('\n');
}

function buildFaqPrompt(input: FaqChatInput, siteContext: string): string {
  const language: SiteKnowledgeLanguage = input.language === 'en' ? 'en' : 'ar';
  const lang = language === 'en' ? 'English' : 'Arabic';
  const kb = formatKnowledgeBaseForPrompt(language);
  return [
    `You are a helpful assistant for the Shamal Private University web portal.`,
    `Answer the user's question in ${lang} using the FAQ knowledge base AND the live site context below.`,
    `Rules:`,
    `- Prefer the FAQ for how-to steps and workflows.`,
    `- Use the live site context for portal pages, library categories, recent news titles/summaries, and configured fees/tuition amounts.`,
    `- Plain text only (no markdown, bullet symbols, or hashtags).`,
    `- Maximum ${MAX_FAQ_ANSWER_LEN} characters.`,
    `- Be concise and friendly (2–5 sentences).`,
    `- Never invent policies, phone numbers, emails, dates, or fees that are not present in the provided context.`,
    `- You may cite exact fee or tuition amounts only when they appear in the live site context.`,
    `- If the question is about this university portal but the answer is not covered, politely say you cannot help with that detail and suggest contacting Student Affairs.`,
    `- If the question is unrelated to the university portal, politely decline.`,
    `FAQ knowledge base:`,
    kb,
    `Live site context:`,
    siteContext,
    `User question:`,
    input.question.trim(),
  ].join('\n');
}

type StudyPlanSnapshot = Awaited<ReturnType<AcademicService['getMyStudyPlan']>>;

function courseStatusLine(course: StudyPlanSnapshot['terms'][number]['courses'][number]): string {
  if (course.practicalFailed) {
    return `${course.name} (${course.code}): practical ${course.practicalScore} — failed practical (theory blocked)`;
  }
  if (course.hasGrade && course.totalScore != null) {
    const passed = course.totalScore >= PASS_TOTAL_MIN;
    return `${course.name} (${course.code}): total ${course.totalScore} — ${passed ? 'passed' : 'failed'} (pass mark ${PASS_TOTAL_MIN})`;
  }
  if (course.practicalPublished) {
    return `${course.name} (${course.code}): practical ${course.practicalScore}, theory not published yet`;
  }
  return `${course.name} (${course.code}): no published grade yet`;
}

function formatStudyPlanYear(plan: StudyPlanSnapshot): string {
  const lines: string[] = [
    `Study year ${plan.selectedStudyYear} (year GPA: ${plan.yearGpa ?? 'not available'})`,
  ];
  for (const block of plan.terms) {
    lines.push(
      `  Term ${block.term} (term GPA: ${block.termGpa ?? 'not available'}):`
    );
    if (block.courses.length === 0) {
      lines.push('    (no courses)');
      continue;
    }
    for (const course of block.courses) {
      lines.push(`    - ${courseStatusLine(course)}`);
    }
  }
  return lines.join('\n');
}

function buildAcademicStandingPrompt(
  language: 'ar' | 'en',
  context: string
): string {
  const lang = language === 'en' ? 'English' : 'Arabic';
  return [
    `You are an academic assistant for Shamal Private University students.`,
    `Explain the student's current academic standing in ${lang} using ONLY the structured context below.`,
    `Rules:`,
    `- Plain text only (no markdown, no bullet symbols, no hashtags).`,
    `- Up to 3 short paragraphs.`,
    `- Maximum ${MAX_STANDING_LEN} characters.`,
    `- Cover: current year/term progress, completed vs pending grades, strengths/risks based on published totals, and what remains unclear if grades are pending.`,
    `- Never invent courses, grades, GPA values, policies, or graduation requirements that are not in the context.`,
    `- Do not change grades or give legal/medical advice.`,
    `- If data is incomplete, say so clearly and suggest checking the study plan or contacting Student Affairs / Exam Office as appropriate.`,
    `- Course pass mark in this system is ${PASS_TOTAL_MIN} after published practical+theory (unless context says otherwise).`,
    `Student academic context:`,
    context,
  ].join('\n');
}

export class AiService {
  constructor(
    private readonly env: Env,
    private readonly prisma: PrismaClient,
    private readonly academic: AcademicService
  ) {}

  async summarizeNews(input: SummarizeNewsInput): Promise<{ summary: string }> {
    const apiKey = this.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      throw new AppError(503, 'AI is not configured on this server');
    }

    const prompt = buildSummarizePrompt(input);
    const model = this.env.GEMINI_MODEL?.trim() || 'gemini-flash-lite-latest';
    const raw = await geminiGenerateText(apiKey, prompt, model);
    return { summary: normalizeSummary(raw) };
  }

  async suggestAppealWording(
    input: SuggestAppealWordingInput
  ): Promise<{ suggestedReason: string }> {
    const apiKey = this.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      throw new AppError(503, 'AI is not configured on this server');
    }

    const prompt = buildAppealWordingPrompt(input);
    const model = this.env.GEMINI_MODEL?.trim() || 'gemini-flash-lite-latest';
    const raw = await geminiGenerateText(apiKey, prompt, model);
    return { suggestedReason: normalizeText(raw, MAX_APPEAL_LEN) };
  }

  async answerFaq(input: FaqChatInput): Promise<{ answer: string }> {
    const apiKey = this.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      throw new AppError(503, 'AI is not configured on this server');
    }

    const language: SiteKnowledgeLanguage = input.language === 'en' ? 'en' : 'ar';
    let siteContext: string;
    try {
      const facts = await loadDynamicSiteFacts(this.prisma);
      siteContext = formatSiteKnowledgeForPrompt(language, facts);
    } catch {
      siteContext =
        language === 'en'
          ? 'Live site facts are temporarily unavailable. Answer only from the FAQ knowledge base and do not invent fees or contact details.'
          : 'البيانات الحية للموقع غير متاحة مؤقتاً. أجب فقط من قاعدة الأسئلة الشائعة ولا تخترع رسوماً أو بيانات تواصل.';
    }

    const prompt = buildFaqPrompt(input, siteContext);
    const model = this.env.GEMINI_MODEL?.trim() || 'gemini-flash-lite-latest';
    const raw = await geminiGenerateText(apiKey, prompt, model);
    return { answer: normalizeText(raw, MAX_FAQ_ANSWER_LEN) };
  }

  async explainAcademicStanding(
    userId: string,
    input: ExplainAcademicStandingInput
  ): Promise<{ explanation: string }> {
    const apiKey = this.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      throw new AppError(503, 'AI is not configured on this server');
    }

    const language = input.language === 'en' ? 'en' : 'ar';

    const student = await this.prisma.student.findUnique({
      where: { userId },
      include: {
        user: { select: { name: true, email: true } },
        department: { include: { college: { select: { name: true } } } },
      },
    });
    if (!student) {
      throw new AppError(404, 'Student profile not found');
    }

    const currentPlan = await this.academic.getMyStudyPlan(userId, 'STUDENT');
    const yearBlocks: string[] = [];
    for (let year = 1; year <= currentPlan.currentStudyYear; year += 1) {
      const plan =
        year === currentPlan.selectedStudyYear
          ? currentPlan
          : await this.academic.getMyStudyPlan(userId, 'STUDENT', year);
      yearBlocks.push(formatStudyPlanYear(plan));
    }

    const results = await this.academic.getMyResults(userId, 'STUDENT');
    const publishedCount = Array.isArray(results.results) ? results.results.length : 0;

    const context = [
      `Name: ${student.user.name}`,
      `Email: ${student.user.email}`,
      `Academic number: ${student.academicNumber}`,
      `College: ${student.department.college?.name ?? '—'}`,
      `Department: ${student.department.name} (${student.department.code})`,
      `Academic year label: ${student.academicYear}`,
      `Current study year: ${currentPlan.currentStudyYear} of ${currentPlan.maxStudyYears}`,
      `Current term: ${currentPlan.currentTerm}`,
      `Overall GPA from published complete results: ${
        results.pendingCurrentTerm
          ? 'hidden until current term is fully graded'
          : (results.gpa ?? 'not available')
      }`,
      `Published complete exam results count: ${
        results.pendingCurrentTerm ? 'hidden (term pending)' : publishedCount
      }`,
      `Current-term grades visibility: ${
        results.pendingCurrentTerm
          ? 'pending — not all current-term courses have full practical+theory yet'
          : 'current term complete; grades and GPA visible'
      }`,
      `Study plan by year:`,
      ...yearBlocks,
    ].join('\n');

    const prompt = buildAcademicStandingPrompt(language, context);
    const model = this.env.GEMINI_MODEL?.trim() || 'gemini-flash-lite-latest';
    const raw = await geminiGenerateText(apiKey, prompt, model);
    return { explanation: normalizeStandingText(raw) };
  }
}
