import { z } from 'zod';

export const summarizeNewsSchema = z.object({
  content: z.string().min(40, 'Content too short to summarize').max(20000),
  title: z.string().max(300).optional(),
  language: z.enum(['ar', 'en']).optional(),
});

export type SummarizeNewsInput = z.infer<typeof summarizeNewsSchema>;

export const summarizePublicNewsSchema = z.object({
  language: z.enum(['ar', 'en']).optional(),
});

export type SummarizePublicNewsInput = z.infer<typeof summarizePublicNewsSchema>;

export const suggestAppealWordingSchema = z.object({
  reason: z.string().min(5, 'Reason too short').max(5000),
  courseName: z.string().max(200).optional(),
  language: z.enum(['ar', 'en']).optional(),
});

export type SuggestAppealWordingInput = z.infer<typeof suggestAppealWordingSchema>;

export const faqChatSchema = z.object({
  question: z.string().min(3, 'Question too short').max(500),
  language: z.enum(['ar', 'en']).optional(),
});

export type FaqChatInput = z.infer<typeof faqChatSchema>;

export const explainAcademicStandingSchema = z.object({
  language: z.enum(['ar', 'en']).optional(),
});

export type ExplainAcademicStandingInput = z.infer<typeof explainAcademicStandingSchema>;
