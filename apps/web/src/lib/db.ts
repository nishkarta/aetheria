import Dexie, { type EntityTable } from 'dexie';

export interface DbMemory {
  id: string;
  title: string;
  content: string;
  date: string; // ISO date string
  weather: string;
  weatherDetailed?: string;
  weatherIcon?: string;
  location: string;
  lat?: number;
  lng?: number;
  mood: string;
  moodScore: number;
  moodDetailed?: string;
  quote?: string;
  paragraphs?: string[];
  tags: string[];
  image?: string;
  isFavorite: boolean;
  embedding?: number[]; // Semantic vector embedding (384-d normalized)
  audio?: {
    duration: string;
    totalSeconds: number;
    currentSeconds?: number;
    title: string;
    transcript?: string;
    blob?: Blob;
  };
  // Compatibility fields
  entryDate?: string;
  photos?: string[];
  createdAt?: string;
  updatedAt?: string;
  userId?: string;
  moodLabel?: string;
  isEncrypted?: boolean;
}

export interface DbMediaItem {
  id: string;
  title: string;
  date: string;
  location: string;
  coords?: string;
  camera?: string;
  lens?: string;
  image: string;
  isFavorite: boolean;
  linkedMemoryId?: string;
  // Compatibility fields
  url?: string;
  thumbnailUrl?: string;
  locationName?: string;
  entryId?: string;
  mediaType?: string;
  cameraModel?: string;
  lensModel?: string;
  dateCaptured?: string;
}

export const SEED_MEMORIES: DbMemory[] = [
  {
    id: 'entry-1',
    userId: 'user-1',
    title: 'Sunset Walk along the Shoreline',
    content: 'A gentle breeze and soft sunlight rolling over the coastal bluffs. Took a slow hour away from digital screens to simply observe the waves crashing in steady rhythm against the rocks and write down three things I am genuinely grateful for.',
    date: '2026-10-20T14:15:00Z',
    entryDate: '2026-10-20T14:15:00Z',
    createdAt: '2026-10-20T14:15:00Z',
    updatedAt: '2026-10-20T14:15:00Z',
    weather: 'Mild & Sunny',
    weatherDetailed: '21°C Mild & Ocean Breeze',
    weatherIcon: '🌤️',
    location: 'San Francisco, CA',
    lat: 37.7749,
    lng: -122.4194,
    mood: '🌿 Serene & Joyful',
    moodScore: 4,
    moodDetailed: '78% Calm & Grounded',
    quote: 'The ocean has a way of dissolving the mental clutter of the week into pure, rhythmic presence.',
    paragraphs: [
      'A gentle breeze and soft sunlight rolling over the coastal bluffs. Took a slow hour away from digital screens to simply observe the waves crashing in steady rhythm against the rocks and write down three things I am genuinely grateful for.',
      'The shoreline here has a unique quiet in the mid-afternoon. Gulls bank against the onshore winds while families walk down near the surf line. As the light angled lower, golden highlights danced on the foam.',
      'Walking back along the coastal trail, my breath deepened and the tension from the week dissipated completely. Being near moving water always restores perspective.',
    ],
    tags: ['#calm', '#gratitude', '#nature', '#shoreline'],
    image: 'https://images.unsplash.com/photo-1506146332389-18140dc7b2fb?auto=format&fit=crop&w=1200&q=80',
    photos: ['https://images.unsplash.com/photo-1506146332389-18140dc7b2fb?auto=format&fit=crop&w=1200&q=80'],
    isFavorite: true,
    isEncrypted: true,
    audio: {
      duration: '2:45',
      totalSeconds: 165,
      currentSeconds: 0,
      title: 'Pacific Shoreline Waves & Evening Thoughts',
      transcript: 'The afternoon breeze through the window smelled of fresh eucalyptus. Sat down with a warm cup of herbal tea to pause and appreciate the quiet rhythm of today. The ocean waves crashing in steady rhythm against the rocks dissolve the mental clutter of the week into pure, rhythmic presence.',
    },
  },
  {
    id: 'entry-7',
    userId: 'user-1',
    title: 'Morning Fog at Embarcadero',
    content: 'Watching the Bay Bridge emerge from the morning fog with hot espresso. The ferry horns sounded distant and calming across the harbor.',
    date: '2026-10-18T07:15:00Z',
    entryDate: '2026-10-18T07:15:00Z',
    createdAt: '2026-10-18T07:15:00Z',
    updatedAt: '2026-10-18T07:15:00Z',
    weather: 'Cool Fog',
    weatherDetailed: '15°C Morning Sea Fog',
    weatherIcon: '🌫️',
    location: 'San Francisco, CA',
    lat: 37.7955,
    lng: -122.3937,
    mood: '☕ Quiet Contemplation',
    moodScore: 4,
    moodDetailed: '85% Reflective',
    quote: 'The city in morning fog is a sanctuary of quiet anticipation.',
    paragraphs: [
      'Early morning walk along the Embarcadero before the city awakened. The thick Pacific fog hung low beneath the Bay Bridge spans, turning the harbor into a monochrome watercolor.',
      'Found a quiet wooden bench near Pier 7 with a warm double espresso. Ferry horns sounded at steady intervals, muffled by the mist.',
      'San Francisco in the early morning has a timeless, introspective beauty that always clears my head.',
    ],
    tags: ['#sanfrancisco', '#calm', '#morning', '#travel'],
    image: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=1200&q=80',
    photos: ['https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=1200&q=80'],
    isFavorite: true,
    isEncrypted: true,
  },
  {
    id: 'entry-2',
    userId: 'user-1',
    title: 'Morning Mist in the Bamboo Forest',
    content: 'Arrived at sunrise. The gentle clacking of the bamboo stalks in the wind creates an organic chime that slows the heart rate instantly. Found a small wooden bench to sit in quiet presence.',
    date: '2026-10-18T08:40:00Z',
    entryDate: '2026-10-18T08:40:00Z',
    createdAt: '2026-10-18T08:40:00Z',
    updatedAt: '2026-10-18T08:40:00Z',
    weather: 'Fresh Morning',
    weatherDetailed: '16°C Fresh Morning Mist',
    weatherIcon: '🍃',
    location: 'Kyoto, Japan',
    lat: 35.0116,
    lng: 135.7681,
    mood: '🎋 Stillness & Wonder',
    moodScore: 5,
    moodDetailed: '92% Deep Focus & Peace',
    quote: 'The wind through the stalks sounds like a chime made by nature itself, quieting every racing thought.',
    paragraphs: [
      'Arrived at sunrise before the early travelers gathered. The morning mist clung low between the emerald culms, diffusing the first dawn rays into soft shafts of ambient light.',
      'The gentle clacking of the bamboo stalks in the mountain wind creates an organic chime that slows the heart rate instantly. Found a small weathered wooden bench tucked off the stone path to sit in quiet presence.',
      'Every breath felt clean and damp with the scent of cedar and wet moss. I sat for forty minutes without touching my phone, letting the forest wash away the fatigue of yesterday transit.',
    ],
    tags: ['#travel', '#kyoto', '#mindfulness', '#zen'],
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
    photos: ['https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80'],
    isFavorite: true,
    isEncrypted: true,
  },
  {
    id: 'entry-3',
    userId: 'user-1',
    title: 'Golden Hour Notebook Sketches',
    content: 'Watching riverboats drift by along the Seine. The soft honey-colored stone facades reflect the warm autumn light beautifully. Finished sketching a small archway in my notebook.',
    date: '2026-09-28T18:45:00Z',
    entryDate: '2026-09-28T18:45:00Z',
    createdAt: '2026-09-28T18:45:00Z',
    updatedAt: '2026-09-28T18:45:00Z',
    weather: 'Soft Autumn',
    weatherDetailed: '19°C Mild & Golden Hour',
    weatherIcon: '⛅',
    location: 'Paris, France',
    lat: 48.8566,
    lng: 2.3522,
    mood: '✨ Inspired / Serene',
    moodScore: 5,
    moodDetailed: '88% Inspired Clarity',
    quote: 'The city slows down when you look at it through ink and paper. Every archway and rippling reflection becomes an invitation to stay still.',
    paragraphs: [
      'The late afternoon sun turned the Seine into a ribbon of molten bronze. Sitting along the quai near Île de la Cité, I opened my linen-bound notebook and began loose sketches of the limestone arches spanning the river.',
      'A lone riverboat glided silently beneath the Pont Neuf, leaving gentle ripples that caught the dying amber rays.',
      'Moments like this remind me why private journaling matters so much in a hyper-connected world. It creates an intimate sanctuary where raw impressions aren’t broadcast or judged, but safely preserved in quiet gratitude.',
    ],
    tags: ['#travel', '#art', '#paris', '#sunset', '#mindfulness'],
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80',
    photos: ['https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80'],
    isFavorite: false,
    isEncrypted: true,
  },
  {
    id: 'entry-5',
    userId: 'user-1',
    title: 'Nordic Fjord Reflections & Aurora',
    content: 'Standing at the edge of the glassy fjord under emerald ribbons weaving through the arctic night. The stillness is unlike anything else.',
    date: '2026-09-10T21:45:00Z',
    entryDate: '2026-09-10T21:45:00Z',
    createdAt: '2026-09-10T21:45:00Z',
    updatedAt: '2026-09-10T21:45:00Z',
    weather: 'Crisp Arctic',
    weatherDetailed: '4°C Crisp & Clear Arctic Sky',
    weatherIcon: '🌌',
    location: 'Tromsø, Norway',
    lat: 69.6492,
    lng: 18.9553,
    mood: '🌌 Wonder & Awe',
    moodScore: 5,
    moodDetailed: '96% Transcendent Wonder',
    quote: 'Under the emerald green ribbons of the aurora, the stillness of the arctic night feels sacred.',
    paragraphs: [
      'Standing at the edge of the glassy fjord under emerald ribbons weaving through the arctic night. The water was so still it mirrored the constellations and glowing green curtains with crystal clarity.',
      'The temperature dropped well below freezing, but wrapped in wool blankets with a thermos of spiced tea, time seemed to halt.',
      'A profound sense of smallness and gratitude filled the night. Nature needs no commentary; it simply commands reverence.',
    ],
    tags: ['#travel', '#nordic', '#nature', '#aurora'],
    image: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80',
    photos: ['https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80'],
    isFavorite: true,
    isEncrypted: true,
  },
  {
    id: 'entry-6',
    userId: 'user-1',
    title: 'Coastal Highway Cliff Shadows',
    content: 'Winding down Highway 1 with ocean mist drifting across the redwoods. Golden light slicing across the Pacific swells.',
    date: '2026-08-24T16:10:00Z',
    entryDate: '2026-08-24T16:10:00Z',
    createdAt: '2026-08-24T16:10:00Z',
    updatedAt: '2026-08-24T16:10:00Z',
    weather: 'Ocean Fog',
    weatherDetailed: '22°C Coastal Fog & Sunbreaks',
    weatherIcon: '🌊',
    location: 'Big Sur, CA',
    lat: 36.2704,
    lng: -121.8081,
    mood: '🌊 Cinematic Freedom',
    moodScore: 4,
    moodDetailed: '80% Exhilaration',
    quote: 'Highway 1 bends between ancient redwoods and crashing Pacific surf, pure cinematic freedom.',
    paragraphs: [
      'Winding down Highway 1 with ocean mist drifting across the coastal redwoods. The Pacific opened up in sweeping vistas around every hairpin turn, with breakers crashing hundreds of feet below.',
      'Pulled over at a turnout overlooking Bixby Bridge. The fog rolled in waves across the canyons, catching late afternoon sunbeams that turned the mist golden.',
      'Nothing compares to California rugged coast for clearing mental cobwebs and reigniting artistic inspiration.',
    ],
    tags: ['#california', '#roadtrip', '#ocean', '#film'],
    image: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=1200&q=80',
    photos: ['https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=1200&q=80'],
    isFavorite: false,
    isEncrypted: true,
  },
];

export const SEED_MEDIA: DbMediaItem[] = [
  {
    id: 'media-sf-1',
    title: 'Port of San Francisco',
    date: '2026-10-20T14:15:00Z',
    location: 'San Francisco, CA',
    locationName: 'San Francisco, CA • Oct 20, 2026',
    coords: '37.7749° N, 122.4194° W',
    camera: 'Sony α7 IV',
    lens: '35mm f/1.8 • 1/320s • ISO 100',
    image: 'https://images.unsplash.com/photo-1506146332389-18140dc7b2fb?auto=format&fit=crop&w=1200&q=80',
    url: 'https://images.unsplash.com/photo-1506146332389-18140dc7b2fb?auto=format&fit=crop&w=1200&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1506146332389-18140dc7b2fb?auto=format&fit=crop&w=600&q=80',
    isFavorite: true,
    linkedMemoryId: 'entry-1',
    entryId: 'entry-1',
    cameraModel: 'Sony α7 IV',
    lensModel: '35mm f/1.8 • 1/320s • ISO 100',
    dateCaptured: '2026-10-20T14:15:00Z',
  },
  {
    id: 'media-kyoto-1',
    title: 'Gion Historic Alley',
    date: '2026-09-14T18:40:00Z',
    location: 'Kyoto, Japan',
    locationName: 'Kyoto, Japan • Sep 14, 2026',
    coords: '35.0116° N, 135.7681° E',
    camera: 'Fujifilm X-T5',
    lens: '23mm f/1.4 • 1/160s • ISO 320',
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
    url: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80',
    isFavorite: true,
    linkedMemoryId: 'entry-2',
    entryId: 'entry-2',
    cameraModel: 'Fujifilm X-T5',
    lensModel: '23mm f/1.4 • 1/160s • ISO 320',
    dateCaptured: '2026-09-14T18:40:00Z',
  },
  {
    id: 'media-paris-1',
    title: 'Eiffel Tower Sunset Riverbank',
    date: '2026-09-28T18:45:00Z',
    location: 'Paris, France',
    locationName: 'Paris, France • Sep 28, 2026',
    coords: '48.8566° N, 2.3522° E',
    camera: 'Leica Q2',
    lens: '28mm f/1.7 • 1/500s • ISO 200',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80',
    url: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80',
    isFavorite: false,
    linkedMemoryId: 'entry-3',
    entryId: 'entry-3',
    cameraModel: 'Leica Q2',
    lensModel: '28mm f/1.7 • 1/500s • ISO 200',
    dateCaptured: '2026-09-28T18:45:00Z',
  },
  {
    id: 'media-norway-1',
    title: 'Arctic Fjord Emerald Aurora',
    date: '2026-09-10T21:45:00Z',
    location: 'Tromsø, Norway',
    locationName: 'Tromsø, Norway • Sep 10, 2026',
    coords: '69.6492° N, 18.9553° E',
    camera: 'Nikon Z6 II',
    lens: '24-70mm f/2.8 • 4.0s • ISO 1600',
    image: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80',
    url: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=600&q=80',
    isFavorite: true,
    linkedMemoryId: 'entry-5',
    entryId: 'entry-5',
    cameraModel: 'Nikon Z6 II',
    lensModel: '24-70mm f/2.8 • 4.0s • ISO 1600',
    dateCaptured: '2026-09-10T21:45:00Z',
  },
  {
    id: 'media-bigsur-1',
    title: 'Highway 1 Coastal Bluffs & Tidepools',
    date: '2026-08-24T16:10:00Z',
    location: 'Big Sur, CA',
    locationName: 'Big Sur, CA • Aug 24, 2026',
    coords: '36.2704° N, 121.8081° W',
    camera: 'Canon EOS R5',
    lens: '50mm f/1.2 • 1/1000s • ISO 100',
    image: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=1200&q=80',
    url: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=1200&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=600&q=80',
    isFavorite: false,
    linkedMemoryId: 'entry-6',
    entryId: 'entry-6',
    cameraModel: 'Canon EOS R5',
    lensModel: '50mm f/1.2 • 1/1000s • ISO 100',
    dateCaptured: '2026-08-24T16:10:00Z',
  },
  {
    id: 'media-sf-2',
    title: 'Embarcadero Bay Bridge Morning Mist',
    date: '2026-10-18T07:15:00Z',
    location: 'San Francisco, CA',
    locationName: 'San Francisco, CA • Oct 18, 2026',
    coords: '37.7955° N, 122.3937° W',
    camera: 'Leica Q2',
    lens: '28mm f/1.7 • 1/250s • ISO 200',
    image: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=1200&q=80',
    url: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=1200&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=600&q=80',
    isFavorite: true,
    linkedMemoryId: 'entry-7',
    entryId: 'entry-7',
    cameraModel: 'Leica Q2',
    lensModel: '28mm f/1.7 • 1/250s • ISO 200',
    dateCaptured: '2026-10-18T07:15:00Z',
  },
];

export class AetheriaDatabase extends Dexie {
  memories!: EntityTable<DbMemory, 'id'>;
  mediaVault!: EntityTable<DbMediaItem, 'id'>;

  constructor() {
    super('AetheriaDatabase');
    this.version(1).stores({
      memories: 'id, date, location, mood, *tags, createdAt',
      mediaVault: 'id, date, location, isFavorite, linkedMemoryId',
    });
    // Version 2: adds support for semantic memory vector embeddings
    this.version(2).stores({
      memories: 'id, date, location, mood, *tags, createdAt',
      mediaVault: 'id, date, location, isFavorite, linkedMemoryId',
    });
  }
}

export const db = new AetheriaDatabase();

export const DB_INITIALIZED_KEY = 'aetheria_db_initialized';
export const TOUR_DISMISSED_KEY = 'aetheria_tour_dismissed';
export const VAULT_MIRROR_KEY = 'aetheria_vault_mirror_v1';

export const SEED_MEMORY_IDS = ['entry-1', 'entry-2', 'entry-3', 'entry-5', 'entry-6', 'entry-7'];
export const SEED_MEDIA_IDS = ['media-sf-1', 'media-kyoto-1', 'media-paris-1', 'media-norway-1', 'media-bigsur-1', 'media-sf-2'];

export interface VaultMirrorPayload {
  version: 1;
  updatedAt: string;
  memories: DbMemory[];
  mediaVault: DbMediaItem[];
}

export interface VaultBackupPayload {
  app: string;
  version: 1;
  exportedAt: string;
  counts: {
    memories: number;
    media: number;
  };
  memories: DbMemory[];
  mediaVault: DbMediaItem[];
}

/**
 * Strips non-serializable binary Blobs from audio memo while preserving
 * all text, coordinates, dates, moods, tags, quotes, and 384-d vector embeddings.
 */
export function sanitizeMemoryForMirror(memory: DbMemory): DbMemory {
  if (memory.audio && memory.audio.blob) {
    const { blob, ...audioWithoutBlob } = memory.audio;
    return { ...memory, audio: audioWithoutBlob };
  }
  return memory;
}

/**
 * Syncs all user records in Dexie to a crash-proof localStorage mirror.
 * Automatically filters out any hardcoded seed items before writing.
 * Never overwrites a non-empty localStorage mirror with an empty array unless
 * `allowEmpty: true` is explicitly passed (e.g. after an intentional user delete).
 */
export async function syncMemoriesToLocalStorage(options?: { allowEmpty?: boolean }): Promise<void> {
  if (typeof window === 'undefined') return;

  const allowEmpty = options?.allowEmpty ?? false;

  try {
    const [rawMemories, rawMedia] = await Promise.all([
      db.memories.toArray(),
      db.mediaVault.toArray(),
    ]);

    const seedMemSet = new Set(SEED_MEMORY_IDS);
    const seedMediaSet = new Set(SEED_MEDIA_IDS);

    const nonSeedMemories = rawMemories.filter((m) => !seedMemSet.has(m.id));
    const nonSeedMedia = rawMedia.filter((m) => !seedMediaSet.has(m.id));

    // Guard: NEVER wipe an existing non-empty backup with [] unless explicitly allowed
    if (!allowEmpty && nonSeedMemories.length === 0 && nonSeedMedia.length === 0) {
      const existingRaw = localStorage.getItem(VAULT_MIRROR_KEY);
      if (existingRaw) {
        try {
          const existing = JSON.parse(existingRaw);
          const hasExistingMemories = Array.isArray(existing?.memories) && existing.memories.length > 0;
          const hasExistingMedia = Array.isArray(existing?.mediaVault) && existing.mediaVault.length > 0;
          if (hasExistingMemories || hasExistingMedia) {
            console.warn('[Aetheria Mirror] Prevented empty overwrite of non-empty localStorage mirror.');
            return;
          }
        } catch {
          // Ignore parse error on corrupt mirror
        }
      }
    }

    const sanitizedMemories = nonSeedMemories.map(sanitizeMemoryForMirror);

    const payload: VaultMirrorPayload = {
      version: 1,
      updatedAt: new Date().toISOString(),
      memories: sanitizedMemories,
      mediaVault: nonSeedMedia,
    };

    localStorage.setItem(VAULT_MIRROR_KEY, JSON.stringify(payload));
    localStorage.setItem(DB_INITIALIZED_KEY, 'true');
  } catch (err: any) {
    // If quota is exceeded due to high-res media snapshots, save text & metadata safely
    if (err && (err.name === 'QuotaExceededError' || err.code === 22)) {
      try {
        console.warn('[Aetheria Mirror] Storage quota hit; pruning large thumbnails for mirror.');
        const rawMemories = await db.memories.toArray();
        const seedMemSet = new Set(SEED_MEMORY_IDS);
        const nonSeedMemories = rawMemories.filter((m) => !seedMemSet.has(m.id));

        if (!allowEmpty && nonSeedMemories.length === 0) {
          const existingRaw = localStorage.getItem(VAULT_MIRROR_KEY);
          if (existingRaw) {
            try {
              const existing = JSON.parse(existingRaw);
              if (Array.isArray(existing?.memories) && existing.memories.length > 0) {
                return;
              }
            } catch {
              // Ignore
            }
          }
        }

        const textMemories = nonSeedMemories.map((m) => {
          const sanitized = sanitizeMemoryForMirror(m);
          if (sanitized.image && sanitized.image.length > 50000) {
            return { ...sanitized, image: undefined, photos: [] };
          }
          return sanitized;
        });

        const payload: VaultMirrorPayload = {
          version: 1,
          updatedAt: new Date().toISOString(),
          memories: textMemories,
          mediaVault: [],
        };
        localStorage.setItem(VAULT_MIRROR_KEY, JSON.stringify(payload));
        localStorage.setItem(DB_INITIALIZED_KEY, 'true');
      } catch (fallbackErr) {
        console.warn('[Aetheria Mirror] Failed to write fallback mirror:', fallbackErr);
      }
    } else {
      console.warn('[Aetheria Mirror] Failed to sync mirror to localStorage:', err);
    }
  }
}

/**
 * Checks whether the user has dismissed the initial tour / onboarding.
 */
export function isTourDismissed(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return (
      localStorage.getItem(TOUR_DISMISSED_KEY) === 'true' ||
      localStorage.getItem(DB_INITIALIZED_KEY) === 'true' ||
      localStorage.getItem('aetheria_has_dismissed_tour') === 'true' ||
      localStorage.getItem('aetheria_initial_tour_dismissed') === 'true'
    );
  } catch {
    return false;
  }
}

/**
 * Marks the tour as dismissed in localStorage so that seeding is never triggered
 * even if the user deletes all memories (honoring an intentional clean slate).
 */
export function dismissTour(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(TOUR_DISMISSED_KEY, 'true');
    localStorage.setItem(DB_INITIALIZED_KEY, 'true');
  } catch (err) {
    console.warn('[Aetheria DB] Failed to save tour dismissal state:', err);
  }
}

/**
 * Request persistent storage from the browser via navigator.storage.persist().
 * Ensures that the browser will not evict IndexedDB or CacheStorage under
 * storage pressure or device memory constraints.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof window === 'undefined' || !('storage' in navigator)) {
    return false;
  }
  try {
    let isPersisted = false;
    if (navigator.storage.persisted) {
      isPersisted = await navigator.storage.persisted();
    }
    if (!isPersisted && navigator.storage.persist) {
      isPersisted = await navigator.storage.persist();
    }

    if (navigator.storage.persisted) {
      console.log('Storage persisted:', await navigator.storage.persisted());
    } else {
      console.log('Storage persisted:', isPersisted);
    }

    return isPersisted;
  } catch (err) {
    console.warn('[Aetheria Storage] Error requesting persistent storage:', err);
    return false;
  }
}

/**
 * Checks whether persistent storage has been granted by the browser.
 */
export async function isStoragePersisted(): Promise<boolean> {
  if (typeof window === 'undefined' || !('storage' in navigator) || !navigator.storage.persisted) {
    return false;
  }
  try {
    return await navigator.storage.persisted();
  } catch {
    return false;
  }
}

let initPromise: Promise<void> | null = null;

/**
 * Startup initialization (concurrency-safe singleton per page load):
 * 1. Actively purges hardcoded seed items from IndexedDB and localStorage mirror.
 * 2. Auto-seeding is completely disabled (no bulkAdd(SEED_MEMORIES)).
 * 3. Auto-heals missing custom user memories from localStorage mirror.
 */
export function ensureDbSeeded(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (initPromise) return initPromise;

  initPromise = (async () => {
    // 1. Force active persistent storage permission request
    await requestPersistentStorage();

    // 2. Ensure IndexedDB is open before reading or restoring
    await db.open();

    const seedMemSet = new Set(SEED_MEMORY_IDS);
    const seedMediaSet = new Set(SEED_MEDIA_IDS);

    try {
      // 3. PURGE STEP 1: Clean localStorage mirror of any seed items BEFORE reading/restoring
      const rawMirrorPre = localStorage.getItem(VAULT_MIRROR_KEY);
      if (rawMirrorPre) {
        try {
          const mirror = JSON.parse(rawMirrorPre);
          if (mirror && Array.isArray(mirror.memories)) {
            mirror.memories = mirror.memories.filter((m: DbMemory) => !seedMemSet.has(m.id));
            mirror.mediaVault = Array.isArray(mirror.mediaVault)
              ? mirror.mediaVault.filter((m: DbMediaItem) => !seedMediaSet.has(m.id))
              : [];
            localStorage.setItem(VAULT_MIRROR_KEY, JSON.stringify(mirror));
          }
        } catch (err) {
          console.warn('[Aetheria DB] Error cleaning seed items from localStorage mirror:', err);
        }
      }

      // 4. PURGE STEP 2: Delete any existing seed items from IndexedDB
      await db.memories.bulkDelete(SEED_MEMORY_IDS);
      await db.mediaVault.bulkDelete(SEED_MEDIA_IDS);

      // 5. Mark DB as initialized and tour dismissed so auto-seeding is permanently locked out
      localStorage.setItem(DB_INITIALIZED_KEY, 'true');
      localStorage.setItem(TOUR_DISMISSED_KEY, 'true');

      // 6. Restore user memories from cleaned localStorage mirror if any are missing from IndexedDB
      const rawMirror = localStorage.getItem(VAULT_MIRROR_KEY);
      if (rawMirror) {
        try {
          const mirror: VaultMirrorPayload = JSON.parse(rawMirror);
          if (Array.isArray(mirror.memories) && mirror.memories.length > 0) {
            const userMemories = mirror.memories.filter((m: DbMemory) => !seedMemSet.has(m.id));
            const existingMemoryIds = new Set(await db.memories.toCollection().primaryKeys());
            const missingMemories = userMemories.filter((m: DbMemory) => !existingMemoryIds.has(m.id));

            if (missingMemories.length > 0) {
              console.info(`[Aetheria DB] Auto-healing: restoring ${missingMemories.length} user memories from localStorage mirror.`);
              await db.memories.bulkPut(missingMemories);
            }
          }
          if (Array.isArray(mirror.mediaVault) && mirror.mediaVault.length > 0) {
            const userMedia = mirror.mediaVault.filter((m: DbMediaItem) => !seedMediaSet.has(m.id));
            const existingMediaIds = new Set(await db.mediaVault.toCollection().primaryKeys());
            const missingMedia = userMedia.filter((m: DbMediaItem) => !existingMediaIds.has(m.id));

            if (missingMedia.length > 0) {
              console.info(`[Aetheria DB] Auto-healing: restoring ${missingMedia.length} user media items from localStorage mirror.`);
              await db.mediaVault.bulkPut(missingMedia);
            }
          }
        } catch (mirrorErr) {
          console.warn('[Aetheria DB] Error reading vault mirror:', mirrorErr);
        }
      }

      // 7. Keep localStorage mirror in sync with cleaned state (never overwrites non-empty mirror with [])
      await syncMemoriesToLocalStorage();
    } catch (err) {
      console.error('[Aetheria DB] Failed in ensureDbSeeded initialization:', err);
    }
  })();

  return initPromise;
}

/**
 * Exports all reflections and media vault items into a downloadable JSON backup.
 */
export async function exportVaultJson(): Promise<{ success: boolean; filename: string; count: number }> {
  if (typeof window === 'undefined') {
    throw new Error('Export is only available in the browser');
  }

  try {
    const [memories, mediaVault] = await Promise.all([
      db.memories.toArray(),
      db.mediaVault.toArray(),
    ]);

    const cleanMemories = memories.map(sanitizeMemoryForMirror);

    const backupData: VaultBackupPayload = {
      app: 'Aetheria Journal',
      version: 1,
      exportedAt: new Date().toISOString(),
      counts: {
        memories: cleanMemories.length,
        media: mediaVault.length,
      },
      memories: cleanMemories,
      mediaVault,
    };

    const jsonString = JSON.stringify(backupData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const dateStr = new Date().toISOString().split('T')[0];
    const filename = `aetheria-backup-${dateStr}.json`;

    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    return {
      success: true,
      filename,
      count: cleanMemories.length,
    };
  } catch (err) {
    console.error('[Aetheria Backup] Failed to export vault JSON:', err);
    throw err;
  }
}

/**
 * Imports a JSON backup file, upserts all records into IndexedDB, and updates the localStorage mirror.
 */
export async function importVaultJson(file: File): Promise<{ success: boolean; memoryCount: number; mediaCount: number }> {
  if (typeof window === 'undefined') {
    throw new Error('Import is only available in the browser');
  }

  try {
    const text = await file.text();
    const data = JSON.parse(text);

    // Validate payload
    const memories: DbMemory[] = Array.isArray(data.memories)
      ? data.memories
      : Array.isArray(data)
      ? data
      : null;

    if (!memories || !Array.isArray(memories)) {
      throw new Error('Invalid backup file: missing memories array');
    }

    const mediaVault: DbMediaItem[] = Array.isArray(data.mediaVault) ? data.mediaVault : [];

    // Upsert all memories and media into IndexedDB
    if (memories.length > 0) {
      await db.memories.bulkPut(memories);
    }
    if (mediaVault.length > 0) {
      await db.mediaVault.bulkPut(mediaVault);
    }

    // Set locks and mirror immediately
    localStorage.setItem(DB_INITIALIZED_KEY, 'true');
    localStorage.setItem(TOUR_DISMISSED_KEY, 'true');
    await syncMemoriesToLocalStorage();

    return {
      success: true,
      memoryCount: memories.length,
      mediaCount: mediaVault.length,
    };
  } catch (err) {
    console.error('[Aetheria Backup] Failed to import vault JSON:', err);
    throw err;
  }
}
