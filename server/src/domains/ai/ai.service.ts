import type { Env } from '../../config.js';
import { AppError } from '../../utils/AppError.js';
import { geminiGenerateText } from './gemini-client.js';
import type { SummarizeNewsInput, SuggestAppealWordingInput, FaqChatInput } from './ai.schemas.js';
import { formatKnowledgeBaseForPrompt } from './faq-knowledge-base.js';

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

function buildFaqPrompt(input: FaqChatInput): string {
  const lang = input.language === 'en' ? 'English' : 'Arabic';
  const kb = formatKnowledgeBaseForPrompt(input.language ?? 'ar');
  return [
    `You are a helpful FAQ assistant for Shamal Private University web portal.`,
    `Answer the user's question in ${lang} using ONLY the knowledge base below.`,
    `Rules:`,
    `- Plain text only (no markdown, bullet symbols, or hashtags).`,
    `- Maximum ${MAX_FAQ_ANSWER_LEN} characters.`,
    `- If the knowledge base does not contain the answer, politely say you cannot help with that topic and suggest contacting Student Affairs.`,
    `- Do not invent policies, dates, phone numbers, or fees not in the knowledge base.`,
    `- Be concise and friendly (2–4 sentences).`,
    `Knowledge base:`,
    kb,
    `User question:`,
    input.question.trim(),
  ].join('\n');
}

export class AiService {
  constructor(private readonly env: Env) {}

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

    const prompt = buildFaqPrompt(input);
    const model = this.env.GEMINI_MODEL?.trim() || 'gemini-flash-lite-latest';
    const raw = await geminiGenerateText(apiKey, prompt, model);
    return { answer: normalizeText(raw, MAX_FAQ_ANSWER_LEN) };
  }
}
