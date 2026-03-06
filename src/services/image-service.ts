import { Paths, File, Directory } from 'expo-file-system';
import { Food, FeedingApproach, AgeRange } from '../types';
import { GEMINI_API_KEY } from '../config';

const CACHE_DIR_NAME = 'food-images';
const API_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-image-generation:generateContent';

// --- Prompt ---

function buildPrompt(food: Food, approach: FeedingApproach, _ageRange: AgeRange): string {
  let prepStyle: string;
  if (approach === 'BLW') {
    prepStyle = 'finger food pieces, baby-sized portions for self-feeding';
  } else if (approach === 'PUREE') {
    prepStyle = 'smooth puree in a small bowl';
  } else {
    prepStyle = 'baby-friendly portions, mix of pieces and mashed';
  }

  return (
    `Realistic overhead photo of ${food.name} prepared for a baby: ${prepStyle}. ` +
    'Served on a small colorful baby plate on a light wooden table. ' +
    'Soft natural lighting, warm tones, appetizing baby food photography. ' +
    'No text, no watermarks, no hands.'
  );
}

// --- Cache helpers ---

function getCacheDir(): Directory {
  return new Directory(Paths.document, CACHE_DIR_NAME);
}

function cacheFileName(foodId: string, approach: FeedingApproach, ageRange: AgeRange): string {
  return `${foodId}_${approach}_${ageRange}.png`;
}

function getCacheFile(foodId: string, approach: FeedingApproach, ageRange: AgeRange): File {
  return new File(getCacheDir(), cacheFileName(foodId, approach, ageRange));
}

function ensureCacheDir(): void {
  const dir = getCacheDir();
  if (!dir.exists) {
    dir.create();
  }
}

// --- Rate-limiting queue ---

let generating = false;
const queue: Array<() => void> = [];

function enqueue(): Promise<void> {
  if (!generating) {
    generating = true;
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    queue.push(resolve);
  });
}

function dequeue(): void {
  // 1-second delay between calls for free-tier rate limits
  setTimeout(() => {
    const next = queue.shift();
    if (next) {
      next();
    } else {
      generating = false;
    }
  }, 1000);
}

// --- Base64 decode helper ---

function base64ToUint8Array(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// --- Gemini API call ---

async function generateWithGemini(prompt: string): Promise<string | null> {
  const res = await fetch(`${API_URL}?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseModalities: ['image', 'text'],
      },
    }),
  });

  if (!res.ok) {
    console.warn(`[image-service] Gemini API ${res.status}: ${res.statusText}`);
    return null;
  }

  const json = await res.json();
  const parts = json?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return null;

  const imagePart = parts.find(
    (p: { inlineData?: { mimeType: string; data: string } }) =>
      p.inlineData?.mimeType?.startsWith('image/')
  );
  return imagePart?.inlineData?.data ?? null;
}

// --- Public API ---

export async function getFoodImage(
  food: Food,
  approach: FeedingApproach,
  ageRange: AgeRange
): Promise<{ uri: string | null; isLocal: boolean }> {
  // No API key → emoji fallback, no errors
  if (!GEMINI_API_KEY) {
    return { uri: null, isLocal: false };
  }

  try {
    ensureCacheDir();
    const file = getCacheFile(food.id, approach, ageRange);

    // Check cache first
    if (file.exists) {
      return { uri: file.uri, isLocal: true };
    }

    // Queue for rate limiting
    await enqueue();
    try {
      const prompt = buildPrompt(food, approach, ageRange);
      const base64 = await generateWithGemini(prompt);
      if (!base64) {
        return { uri: null, isLocal: false };
      }

      const bytes = base64ToUint8Array(base64);
      file.write(bytes);
      return { uri: file.uri, isLocal: true };
    } finally {
      dequeue();
    }
  } catch (err) {
    console.warn('[image-service] Error generating image:', err);
    return { uri: null, isLocal: false };
  }
}

export async function preloadFoodImages(
  foods: Food[],
  approach: FeedingApproach,
  ageRange: AgeRange
): Promise<void> {
  if (!GEMINI_API_KEY) return;

  for (const food of foods) {
    await getFoodImage(food, approach, ageRange);
  }
}

export async function clearImageCache(): Promise<void> {
  try {
    const dir = getCacheDir();
    if (dir.exists) {
      dir.delete();
    }
  } catch (err) {
    console.warn('[image-service] Error clearing cache:', err);
  }
}
