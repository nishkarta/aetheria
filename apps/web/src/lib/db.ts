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

// Populate on database creation (Dexie native first-open hook)
db.on('populate', () => {
  db.memories.bulkAdd(SEED_MEMORIES);
  db.mediaVault.bulkAdd(SEED_MEDIA);
});

export const TOUR_DISMISSED_KEY = 'aetheria_tour_dismissed';

/**
 * Checks whether the user has dismissed the initial tour / onboarding.
 */
export function isTourDismissed(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return (
      localStorage.getItem(TOUR_DISMISSED_KEY) === 'true' ||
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
  if (typeof window === 'undefined' || !('storage' in navigator) || !navigator.storage.persist) {
    return false;
  }
  try {
    if (navigator.storage.persisted) {
      const alreadyPersisted = await navigator.storage.persisted();
      if (alreadyPersisted) {
        return true;
      }
    }
    const granted = await navigator.storage.persist();
    if (granted) {
      console.info('[Aetheria Storage] Persistent storage successfully granted.');
    } else {
      console.warn('[Aetheria Storage] Persistent storage request was not granted by browser.');
    }
    return granted;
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

/**
 * Helper to ensure database is seeded if already existing but empty.
 *
 * SEED GUARD RULES:
 * 1. NEVER calls db.memories.clear() or deletes the database on startup.
 * 2. Seeding ONLY occurs if (await db.memories.count()) === 0 AND the user has never dismissed the initial tour.
 * 3. If custom memories exist, NEVER re-seeds or overwrites them on dev-server restart or page reload.
 */
export async function ensureDbSeeded(): Promise<void> {
  if (typeof window === 'undefined') return;

  // 1. Storage persistence check on app initialization
  await requestPersistentStorage();

  try {
    // 2. If user dismissed the initial tour, never re-seed (clean slate respected)
    if (isTourDismissed()) {
      return;
    }

    // 3. Count existing memories
    const memoryCount = await db.memories.count();

    // 4. SEED GUARD: Only seed if count is strictly 0. Never overwrite or re-seed existing memories.
    if (memoryCount === 0) {
      await db.memories.bulkAdd(SEED_MEMORIES);
    }

    const mediaCount = await db.mediaVault.count();
    if (mediaCount === 0) {
      await db.mediaVault.bulkAdd(SEED_MEDIA);
    }
  } catch (err) {
    console.error('[Aetheria DB] Failed to initialize Aetheria local database:', err);
  }
}
