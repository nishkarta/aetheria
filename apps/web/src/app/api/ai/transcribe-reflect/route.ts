import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';

const CANDIDATE_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-flash-latest',
] as const;

// Helper timeout so requests never hang if upstream is overloaded
function withTimeout<T>(promise: Promise<T>, ms: number, modelName: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`Timeout: Model ${modelName} did not respond within ${ms / 1000}s`)), ms)
    ),
  ]);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractErrorStatusAndCode(err: any): { status?: number; message: string } {
  const rawMessage = String(err?.message || err || '');
  const numericStatus = Number(err?.status || err?.code || err?.error?.code);
  if (!Number.isNaN(numericStatus) && numericStatus > 0) {
    return { status: numericStatus, message: rawMessage };
  }
  const match = rawMessage.match(/\b(404|429|500|502|503|504)\b/);
  return {
    status: match ? Number(match[1]) : undefined,
    message: rawMessage,
  };
}

function isTransient503(err: any): boolean {
  const { status, message } = extractErrorStatusAndCode(err);
  return status === 503 || /UNAVAILABLE|high demand|overloaded/i.test(message);
}

function shouldFallbackToNextModel(err: any): boolean {
  const { status, message } = extractErrorStatusAndCode(err);
  if (status && [404, 429, 500, 502, 503, 504].includes(status)) {
    return true;
  }
  return /UNAVAILABLE|RESOURCE_EXHAUSTED|NOT_FOUND|Timeout|ECONNRESET|fetch failed/i.test(message);
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not configured in .env.local' },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const audioFile = formData.get('audio') as File | null;

    if (!audioFile) {
      return NextResponse.json({ error: 'No audio file provided' }, { status: 400 });
    }

    const arrayBuffer = await audioFile.arrayBuffer();
    const base64Audio = Buffer.from(arrayBuffer).toString('base64');
    // Strip codec params (e.g. "audio/webm;codecs=opus" -> "audio/webm") for Gemini inlineData compatibility
    const mimeType = (audioFile.type || 'audio/webm').split(';')[0]?.trim() || 'audio/webm';
    console.log(`[Aetheria AI] Voice auto-fill request: rawType=${audioFile.type}, normalizedMime=${mimeType}, bytes=${arrayBuffer.byteLength}`);

    const ai = new GoogleGenAI({ apiKey });

    const promptText = `You are an empathetic, poetic mindfulness journaling assistant for Aetheria.
Listen carefully to this voice reflection audio memo.
Perform two tasks:
1. Understand and transcribe the speaker's thoughts into an organized, reflective prose entry. Include an impactful standalone insight formatted inline as a blockquote (> quoted reflection sentence).
2. Extract a poetic title, the overall emotional tone matching one of the 4 allowed moods, and 2-4 lowercase topic tags.

Format the output strictly according to the requested JSON schema.`;

    const requestConfig = {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: 'Poetic 3-6 word title' },
          content: {
            type: Type.STRING,
            description:
              '1-2 formatted paragraphs preserving line breaks and an inline blockquote (> quote)',
          },
          mood: {
            type: Type.STRING,
            enum: [
              'Sunny & Warm',
              'Cloudy & Pensive',
              'Overcast & Reflective',
              'Rainy & Melancholic',
            ],
          },
          tags: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '2 to 4 lowercase tags without # symbols',
          },
        },
        required: ['title', 'content', 'mood', 'tags'],
      },
    };

    const contentParts = [
      {
        inlineData: {
          data: base64Audio,
          mimeType: mimeType,
        },
      },
      { text: promptText },
    ];

    let responseText: string | null = null;
    let lastError: any = null;

    for (const modelName of CANDIDATE_MODELS) {
      const maxAttemptsForModel = 2; // Up to 1 retry with 800ms backoff on transient 503
      for (let attempt = 1; attempt <= maxAttemptsForModel; attempt++) {
        try {
          console.log(`[Aetheria AI] Attempting reflection generation with: ${modelName} (attempt ${attempt})`);

          const response = await withTimeout(
            ai.models.generateContent({
              model: modelName,
              contents: [{ role: 'user', parts: contentParts }],
              config: requestConfig,
            }),
            20000,
            modelName
          );

          if (response.text) {
            responseText = response.text;
            console.log(`[Aetheria AI] Success using: ${modelName}`);
            break;
          }
          throw new Error(`Empty response from ${modelName}`);
        } catch (err: any) {
          lastError = err;
          const { status, message } = extractErrorStatusAndCode(err);

          if (attempt === 1 && isTransient503(err)) {
            console.warn(`[Aetheria AI] Transient 503 on ${modelName}; retrying after 800ms...`);
            await sleep(800);
            continue;
          }

          console.warn(
            `[Aetheria AI] Model ${modelName} failed (${status ?? 'unknown'}): ${message}. ${
              shouldFallbackToNextModel(err) ? 'Falling back to next model...' : 'Stopping.'
            }`
          );
          break;
        }
      }

      if (responseText) break;
      if (lastError && !shouldFallbackToNextModel(lastError)) break;
    }

    if (!responseText) {
      const { status, message } = extractErrorStatusAndCode(lastError);
      console.error(
        `[Aetheria AI] All voice auto-fill models failed (mimeType=${mimeType}, status=${status ?? 'unknown'}):`,
        message,
        lastError
      );
      return NextResponse.json(
        {
          error: 'Voice AI is temporarily busy—your audio recording is still saved, or try again in a moment.',
          code: 'AI_UNAVAILABLE',
        },
        { status: 503 }
      );
    }

    const parsedData = JSON.parse(responseText);
    return NextResponse.json(parsedData);
  } catch (error: any) {
    console.error('Error in /api/ai/transcribe-reflect:', error);
    return NextResponse.json(
      {
        error: 'Voice AI is temporarily busy—your audio recording is still saved, or try again in a moment.',
        code: 'AI_UNAVAILABLE',
      },
      { status: 503 }
    );
  }
}