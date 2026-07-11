import { AppError } from '../../utils/AppError.js';

type GeminiGenerateResponse = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
  }>;
  error?: { message?: string };
};

export async function geminiGenerateText(
  apiKey: string,
  prompt: string,
  model = 'gemini-flash-lite-latest'
): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: 512,
        },
      }),
    });
  } catch {
    throw new AppError(502, 'AI service is temporarily unavailable');
  }

  const data = (await response.json()) as GeminiGenerateResponse;

  if (!response.ok) {
    const msg = data.error?.message ?? `AI request failed (${response.status})`;
    throw new AppError(response.status === 429 ? 429 : 502, msg);
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (!text) {
    throw new AppError(502, 'AI returned an empty summary');
  }

  return text;
}
