import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export interface EntrySummary {
  title: string;
  mood: string;
  date: string;
  tags?: string[];
}

export interface SynthesizeInsightsResponse {
  summaryNarrative: string;
  mindfulRecommendation: string;
  dominantTheme: string;
}

const withTimeout = <T>(promise: Promise<T>, ms = 25000): Promise<T> => {
  let timeoutId: NodeJS.Timeout;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(`Model request timed out after ${ms / 1000} seconds`));
    }, ms);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => {
    clearTimeout(timeoutId);
  });
};

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not configured in .env.local' },
        { status: 500 }
      );
    }

    let body: any;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON body provided' },
        { status: 400 }
      );
    }

    const entries: EntrySummary[] = Array.isArray(body?.entries)
      ? body.entries
      : Array.isArray(body)
      ? body
      : [];

    if (entries.length === 0) {
      return NextResponse.json(
        { error: 'No recent reflections provided for synthesis' },
        { status: 400 }
      );
    }

    // Format privacy-preserving log (metadata only, no intimate raw entries)
    const recentSummaries = entries
      .slice(0, 10)
      .map((e, idx) => {
        const dateStr = e.date
          ? new Date(e.date).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            })
          : 'Recent';
        const tagsStr = e.tags && e.tags.length > 0 ? ` | Tags: [${e.tags.join(', ')}]` : '';
        return `${idx + 1}. Date: ${dateStr} | Title: "${e.title || 'Untitled'}" | Mood: "${e.mood || 'Reflective'}"${tagsStr}`;
      })
      .join('\n');

    const promptText = `You are an empathetic, poetic mindfulness assistant for Aetheria. Provide a warm, reflective synthesis of the user's emotional dynamics in 2 short paragraphs, followed by a specific mindfulness micro-practice recommendation. All output must be in English and adhere strictly to the JSON schema.

Chronological log of recent reflection titles and moods recorded by the user (their private journal texts remain encrypted on-device):
${recentSummaries}

Required Schema Fields:
1. "summaryNarrative": Exactly 2 short paragraphs written in a warm, poetic, and empathetic tone in English. Reflect on their recent emotional dynamics, gentle shifts, inner challenges, and calm victories without generic clichés or clinical advice.
2. "mindfulRecommendation": Exactly 1 practical, gentle mindfulness micro-practice (1-2 sentences in English) tailored to ground and nurture their current emotional state right now.
3. "dominantTheme": A poetic 2-4 word English phrase capturing their overarching inner arc (e.g., "Grounded Stillness & Renewal" or "Pensive Sea & Morning Light").

All output must be in English and adhere strictly to the JSON schema.`;

    const requestConfig = {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summaryNarrative: {
            type: Type.STRING,
            description:
              '2 concise, poetic paragraphs in English analyzing their recent emotional trajectory and inner cadence',
          },
          mindfulRecommendation: {
            type: Type.STRING,
            description: '1 gentle, actionable mindfulness micro-practice in English',
          },
          dominantTheme: {
            type: Type.STRING,
            description: 'Poetic 2-4 word dominant emotional theme in English',
          },
        },
        required: ['summaryNarrative', 'mindfulRecommendation', 'dominantTheme'],
      },
    };

    const ai = new GoogleGenAI({ apiKey });
    const candidateModels = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];
    let responseText: string | null = null;
    let lastError: any = null;

    for (const modelName of candidateModels) {
      try {
        console.log(`[Aetheria AI Insights] Requesting synthesis with ${modelName}...`);
        const response = await withTimeout(
          ai.models.generateContent({
            model: modelName,
            contents: [{ role: 'user', parts: [{ text: promptText }] }],
            config: requestConfig,
          }),
          25000
        );

        if (response.text) {
          responseText = response.text;
          console.log(`[Aetheria AI Insights] Successfully synthesized via ${modelName}`);
          break;
        }
      } catch (err: any) {
        lastError = err;
        console.warn(
          `[Aetheria AI Insights] Model ${modelName} failed or timed out (${err?.message || err?.status}). Attempting fallback...`
        );
      }
    }

    if (!responseText) {
      throw lastError || new Error('All candidate models failed to synthesize emotional insights.');
    }

    let cleaned = responseText.trim();
    if (cleaned.startsWith('```json')) {
      cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }

    const parsedData: SynthesizeInsightsResponse = JSON.parse(cleaned);

    return NextResponse.json(parsedData, { status: 200 });
  } catch (error: any) {
    console.error('Error in /api/ai/synthesize-insights:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to synthesize emotional insights' },
      { status: 500 }
    );
  }
}
