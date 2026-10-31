import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';

// Helper timeout agar request tidak menggantung jika server Google overload
function withTimeout<T>(promise: Promise<T>, ms: number, modelName: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`Timeout: Model ${modelName} did not respond within ${ms / 1000}s`)), ms)
    ),
  ]);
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
    const mimeType = audioFile.type || 'audio/webm';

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

    // gemini-3.5-flash-lite ditaruh di awal karena responsif dan bebas antrean
    const candidateModels = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];
    let responseText: string | null = null;
    let lastError: any = null;

    for (const modelName of candidateModels) {
      try {
        console.log(`[Aetheria AI] Attempting reflection generation with: ${modelName}`);

        // Maksimal tunggu 12 detik per model
        const response = await withTimeout(
          ai.models.generateContent({
            model: modelName,
            contents: [{ role: 'user', parts: contentParts }],
            config: requestConfig,
          }),
          12000,
          modelName
        );

        if (response.text) {
          responseText = response.text;
          console.log(`[Aetheria AI] Success using: ${modelName}`);
          break;
        }
      } catch (err: any) {
        lastError = err;
        console.warn(`[Aetheria AI] Model ${modelName} failed or timed out: ${err?.message || err}. Moving to next candidate...`);
      }
    }

    if (!responseText) {
      throw lastError || new Error('All candidate models failed or timed out.');
    }

    const parsedData = JSON.parse(responseText);
    return NextResponse.json(parsedData);
  } catch (error: any) {
    console.error('Error in /api/ai/transcribe-reflect:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to process voice reflection' },
      { status: 500 }
    );
  }
}