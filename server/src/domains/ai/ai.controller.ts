import type { Request, Response } from 'express';
import { AppError } from '../../utils/AppError.js';
import { paramId } from '../../utils/paramId.js';
import type { NewsService } from '../news/news.service.js';
import {
  summarizeNewsSchema,
  summarizePublicNewsSchema,
  suggestAppealWordingSchema,
  faqChatSchema,
  explainAcademicStandingSchema,
} from './ai.schemas.js';
import type { AiService } from './ai.service.js';

function resolveLanguage(req: Request, preferred?: 'ar' | 'en'): 'ar' | 'en' {
  if (preferred) return preferred;
  return typeof req.headers['accept-language'] === 'string' &&
    req.headers['accept-language'].toLowerCase().startsWith('en')
    ? 'en'
    : 'ar';
}

export class AiController {
  constructor(
    private readonly ai: AiService,
    private readonly news: NewsService
  ) {}

  summarizeNews = async (req: Request, res: Response) => {
    const body = summarizeNewsSchema.parse(req.body);
    const language = resolveLanguage(req, body.language);
    const result = await this.ai.summarizeNews({ ...body, language });
    res.json(result);
  };

  summarizePublicNews = async (req: Request, res: Response) => {
    const body = summarizePublicNewsSchema.parse(req.body ?? {});
    const language = resolveLanguage(req, body.language);
    const item = await this.news.getById(paramId(req));
    const content = item.content?.trim() ?? '';
    if (content.length < 40) {
      throw new AppError(422, 'Article too short to summarize');
    }
    const result = await this.ai.summarizeNews({
      content,
      title: item.title,
      language,
    });
    res.json(result);
  };

  suggestAppealWording = async (req: Request, res: Response) => {
    const body = suggestAppealWordingSchema.parse(req.body);
    const language = resolveLanguage(req, body.language);
    const result = await this.ai.suggestAppealWording({ ...body, language });
    res.json(result);
  };

  answerFaq = async (req: Request, res: Response) => {
    const body = faqChatSchema.parse(req.body);
    const language = resolveLanguage(req, body.language);
    const result = await this.ai.answerFaq({ ...body, language });
    res.json(result);
  };

  explainAcademicStanding = async (req: Request, res: Response) => {
    const body = explainAcademicStandingSchema.parse(req.body ?? {});
    const language = resolveLanguage(req, body.language);
    const result = await this.ai.explainAcademicStanding(req.authUser!.id, {
      language,
    });
    res.json(result);
  };
}
