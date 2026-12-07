import { db, DbMemory, syncMemoriesToLocalStorage } from './db';

let pipelinePromise: Promise<any> | null = null;

async function getEmbeddingPipeline() {
  if (typeof window === 'undefined') {
    return null;
  }

  if (!pipelinePromise) {
    pipelinePromise = (async () => {
      const { pipeline, env } = await import('@xenova/transformers');
      // Configure transformers.js for browser execution
      env.allowLocalModels = false;
      env.useBrowserCache = true;
      return pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', {
        quantized: true,
      });
    })();
  }

  return pipelinePromise;
}

/**
 * Generates a 384-dimensional normalized vector embedding for the input text using 'Xenova/all-MiniLM-L6-v2'.
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const cleanText = text.trim();
  if (!cleanText) return [];

  const pipe = await getEmbeddingPipeline();
  if (!pipe) return [];

  try {
    const output = await pipe(cleanText, { pooling: 'mean', normalize: true });
    return Array.from(output.data as Float32Array);
  } catch (err) {
    console.error('[Aetheria Embeddings] Failed to extract features:', err);
    return [];
  }
}

/**
 * Calculates cosine similarity between two numeric vectors.
 */
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (!vecA?.length || !vecB?.length || vecA.length !== vecB.length) {
    return 0;
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    const a = vecA[i]!;
    const b = vecB[i]!;
    dotProduct += a * b;
    normA += a * a;
    normB += b * b;
  }

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

export interface MemoryEchoMatch {
  memory: DbMemory;
  similarity: number;
}

/**
 * Finds similar memories from Dexie based on cosine similarity threshold (> 0.35).
 */
export async function findSimilarMemories(
  targetId: string,
  targetEmbedding: number[],
  limit = 3,
  threshold = 0.35
): Promise<MemoryEchoMatch[]> {
  if (!targetEmbedding || targetEmbedding.length === 0) {
    return [];
  }

  try {
    const allMemories = await db.memories.toArray();
    const scored: MemoryEchoMatch[] = [];

    for (const mem of allMemories) {
      if (mem.id === targetId) continue;
      if (!mem.embedding || mem.embedding.length === 0) continue;

      const similarity = cosineSimilarity(targetEmbedding, mem.embedding);
      if (similarity >= threshold) {
        scored.push({ memory: mem, similarity });
      }
    }

    scored.sort((a, b) => b.similarity - a.similarity);
    return scored.slice(0, limit);
  } catch (err) {
    console.error('[Aetheria Embeddings] Error finding similar memories:', err);
    return [];
  }
}

/**
 * Helper to ensure a given memory has an embedding generated & saved.
 */
export async function ensureEmbeddingForMemory(memory: DbMemory): Promise<number[]> {
  if (memory.embedding && memory.embedding.length > 0) {
    return memory.embedding;
  }

  const textToEmbed = `${memory.title}\n${memory.content || ''}\n${(memory.tags || []).join(' ')}`;
  const embedding = await generateEmbedding(textToEmbed);
  if (embedding.length > 0 && memory.id) {
    await db.memories.update(memory.id, { embedding });
    await syncMemoriesToLocalStorage();
  }
  return embedding;
}

/**
 * Batch indexing helper: ensures existing memories in Dexie get embeddings in the background.
 */
export async function indexMissingMemories(onProgress?: (indexed: number, total: number) => void): Promise<void> {
  if (typeof window === 'undefined') return;

  try {
    const memories = await db.memories.toArray();
    const missing = memories.filter((m) => !m.embedding || m.embedding.length === 0);
    if (missing.length === 0) return;

    let count = 0;
    for (const mem of missing) {
      await ensureEmbeddingForMemory(mem);
      count++;
      onProgress?.(count, missing.length);
    }
  } catch (err) {
    console.warn('[Aetheria Embeddings] Batch indexing note:', err);
  }
}
