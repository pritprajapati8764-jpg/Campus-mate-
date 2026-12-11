import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

dotenv.config({ path: '.env.local' });
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '15mb' }));

class GeminiConfigError extends Error {
  status: number;
  constructor(message: string, status = 503) {
    super(message);
    this.name = 'GeminiConfigError';
    this.status = status;
  }
}

function resolveGeminiApiKey(): string {
  const candidates = [
    process.env.GEMINI_API_KEY,
    process.env.API_KEY,
    process.env.GOOGLE_API_KEY,
  ];
  for (const raw of candidates) {
    const trimmed = (raw ?? '').trim();
    if (trimmed && trimmed !== 'MY_GEMINI_API_KEY') {
      return trimmed;
    }
  }
  return '';
}

function getAiClient(): GoogleGenAI {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    throw new GeminiConfigError(
      'GEMINI_API_KEY is not configured. Please add or select your API key in Settings > Secrets and try again.',
      503
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        /503|502|504|UNAVAILABLE|ECONNRESET|ETIMEDOUT|fetch failed/i.test(msg);
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 400 * attempt));
    }
  }
  throw lastError;
}

function parseJsonResponse<T>(rawText: string | undefined): T {
  const cleaned = (rawText ?? '{}')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned || '{}') as T;
}

function handleAiRouteError(routeLabel: string, err: unknown, res: express.Response) {
  if (err instanceof GeminiConfigError) {
    console.warn(`${routeLabel}: ${err.message}`);
    res.status(err.status).json({ error: err.message });
    return;
  }

  const rawMessage = err instanceof Error ? err.message : `Failed during ${routeLabel}.`;

  if (/API_KEY_INVALID|PERMISSION_DENIED|403/i.test(rawMessage)) {
    console.warn(`${routeLabel}: Gemini API key rejected (${rawMessage})`);
    res.status(403).json({
      error:
        'Your Gemini API key was rejected or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  if (/RESOURCE_EXHAUSTED|429/i.test(rawMessage)) {
    console.warn(`${routeLabel}: Gemini API quota exceeded`);
    res.status(429).json({
      error:
        'Gemini AI rate limit reached. Wait a moment and retry, or select a billing-enabled key in Settings > Secrets.',
    });
    return;
  }

  console.error(`${routeLabel} error:`, err);
  res.status(500).json({ error: rawMessage });
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(resolveGeminiApiKey()) });
});

app.post('/api/ai/chat', async (req, res) => {
  try {
    const { message, subject = 'General', beginnerMode = true } = req.body ?? {};
    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: 'A question message is required.' });
      return;
    }

    const ai = getAiClient();

    const systemInstruction = [
      'You are CampusMate AI, a friendly, neutral study tutor built for learners of all ages, fields, and backgrounds worldwide.',
      `Current subject: ${subject}.`,
      beginnerMode
        ? 'Use plain, accessible language, zero unnecessary jargon, and a relatable everyday analogy.'
        : 'Be concise, precise, and exam-focused.',
      'Answer only the current question. Never assume the user is in a specific degree, course, semester, country, or institution unless they explicitly mention it in their message.',
      'Keep explanations crisp, accurate, and easy to read on mobile.',
    ].join(' ');

    const prompt = `User question (Subject: ${subject}): ${message}`;

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: 'Short 3-6 word headline for this explanation.' },
              analogy: { type: Type.STRING, description: 'Simple 1-2 sentence intuition or everyday analogy.' },
              steps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING, description: 'Short bold step lead-in.' },
                    detail: { type: Type.STRING, description: 'Clear 1-sentence step explanation.' },
                  },
                  required: ['label', 'detail'],
                },
                description: '2 to 3 clear step-by-step points.',
              },
              formula: { type: Type.STRING, description: 'Key formula, rule, or snippet, or empty string if none.' },
              summary: { type: Type.STRING, description: 'Short 1-sentence takeaway or worked answer.' },
            },
            required: ['title', 'analogy', 'steps', 'formula', 'summary'],
          },
        },
      })
    );

    const parsed = parseJsonResponse<Record<string, unknown>>(response.text);
    res.json(parsed);
  } catch (err: unknown) {
    handleAiRouteError('AI chat', err, res);
  }
});

app.post('/api/ai/breakdown', async (req, res) => {
  try {
    const {
      topic = '',
      subject = 'General',
      fileName = '',
      mimeType = '',
      fileBase64 = '',
      beginnerMode = true,
    } = req.body ?? {};

    if (!topic && !fileBase64) {
      res.status(400).json({ error: 'Provide a topic or upload a note image/PDF.' });
      return;
    }

    const ai = getAiClient();
    const systemInstruction = [
      'You are CampusMate AI, turning study notes, handwritten pages, or topics from any subject into a clean 4-part study breakdown for any learner.',
      `Target subject: ${subject}.`,
      beginnerMode
        ? 'Explain clearly for a beginner with simple analogies and step-by-step reasoning.'
        : 'Keep explanations concise and exam-ready.',
      'Do not assume any specific degree, semester, institution, or country.',
    ].join(' ');

    const textPrompt = [
      fileName ? `Uploaded file: ${fileName}.` : '',
      topic ? `Topic / Request: ${topic}.` : 'Analyze the attached study material and extract a clear breakdown.',
      'Generate step-by-step explanations, key formulas or rules, a 2-minute revision cheat sheet, and 1 multiple-choice practice question with 4 options.',
    ]
      .filter(Boolean)
      .join(' ');

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
    if (fileBase64 && mimeType) {
      parts.push({
        inlineData: {
          mimeType,
          data: fileBase64,
        },
      });
    }
    parts.push({ text: textPrompt });

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              subject: { type: Type.STRING },
              title: { type: Type.STRING },
              subtitle: { type: Type.STRING },
              steps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    body: { type: Type.STRING },
                  },
                  required: ['title', 'body'],
                },
              },
              formulas: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    formula: { type: Type.STRING },
                    note: { type: Type.STRING },
                  },
                  required: ['label', 'formula', 'note'],
                },
              },
              revision: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              practice: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        label: { type: Type.STRING },
                        isCorrect: { type: Type.BOOLEAN },
                      },
                      required: ['label', 'isCorrect'],
                    },
                  },
                  explanation: { type: Type.STRING },
                },
                required: ['question', 'options', 'explanation'],
              },
            },
            required: ['subject', 'title', 'subtitle', 'steps', 'formulas', 'revision', 'practice'],
          },
        },
      })
    );

    const parsed = parseJsonResponse<Record<string, unknown>>(response.text);
    res.json(parsed);
  } catch (err: unknown) {
    handleAiRouteError('AI breakdown', err, res);
  }
});

app.post('/api/ai/flashcard', async (req, res) => {
  try {
    const { subject = 'General', topic = '' } = req.body ?? {};
    const ai = getAiClient();

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate 1 crisp, universally helpful study flashcard for the subject "${subject}"${topic ? ` focusing on ${topic}` : ''}. Do not assume any specific degree or university. Keep question and answer concise (1-2 sentences each).`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              subject: { type: Type.STRING },
              question: { type: Type.STRING },
              answer: { type: Type.STRING },
            },
            required: ['subject', 'question', 'answer'],
          },
        },
      })
    );

    const parsed = parseJsonResponse<Record<string, unknown>>(response.text);
    res.json(parsed);
  } catch (err: unknown) {
    handleAiRouteError('AI flashcard', err, res);
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CampusMate AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
