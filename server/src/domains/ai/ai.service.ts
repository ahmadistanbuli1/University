import type { PrismaClient } from '@prisma/client';
import type { Env } from '../../config.js';
import { AppError } from '../../utils/AppError.js';
import { geminiGenerateText } from './gemini-client.js';
import type { SummarizeNewsInput, SuggestAppealWordingInput, FaqChatInput } from './ai.schemas.js';
import { formatKnowledgeBaseForPrompt } from './faq-knowledge-base.js';
import {
  formatSiteKnowledgeForPrompt,
  loadDynamicSiteFacts,
  type SiteKnowledgeLanguage,
} from './site-knowledge.js';

const MAX_SUMMARY_LEN = 500;
const MAX_APPEAL_LEN = 1200;
const MAX_FAQ_ANSWER_LEN = 900;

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

export class AiService {
  constructor(
    private readonly env: Env,
    private readonly prisma: PrismaClient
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
}
