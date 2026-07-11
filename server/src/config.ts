import { z } from 'zod';
import { config as loadDotenv } from 'dotenv';
import { resolve } from 'node:path';

loadDotenv({ path: resolve(process.cwd(), '.env') });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  UPLOAD_DIR: z.string().default('./uploads'),
  /** Comma-separated allowed browser origins (e.g. Vercel URL). Used for CORS with credentials. */
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  /** Google Gemini API key — server-side only; never expose to the client. */
  GEMINI_API_KEY: z.string().min(1).optional(),
  /** Gemini model id for generateContent (default: gemini-flash-lite-latest). */
  GEMINI_MODEL: z.string().min(1).default('gemini-flash-lite-latest'),
});

export type Env = z.infer<typeof envSchema>;

export function parseClientOrigins(origin: string): string | string[] {
  const list = origin
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
  if (list.length <= 1) {
    return list[0] ?? 'http://localhost:5173';
  }
  return list;
}

export function loadEnv(): Env {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const msg = parsed.error.flatten().fieldErrors;
    throw new Error(`Invalid environment: ${JSON.stringify(msg)}`);
  }
  return parsed.data;
}
