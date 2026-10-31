import { JournalEntry, MediaItem } from '@aetheria/core';

export interface ExtendedJournalEntry extends JournalEntry {
  paragraphs?: string[];
  quote?: string;
  secondaryPhotos?: { url: string; caption: string }[];
  camera?: string;
  lens?: string;
  coords?: string;
  imageCaption?: string;
  weatherDetailed?: string;
  audio?: any;
}

export const INITIAL_JOURNAL_ENTRIES: ExtendedJournalEntry[] = [
  {
    id: "entry-1",
    userId: "user-1",
    title: "Sunset Walk along the Shoreline",
    entryDate: "2026-10-20T14:15:00Z",
    createdAt: "2026-10-20T14:15:00Z",
    updatedAt: "2026-10-20T14:15:00Z",
    isEncrypted: true,
    isFavorite: true,
    moodScore: 4,
    moodLabel: "🌿 Serene & Joyful",
    weather: {
      temperatureC: 21,
      condition: "Mild & Sunny",
      icon: "🌤️",
    },
    weatherDetailed: "21°C Mild & Ocean Breeze",
    location: {
      name: "San Francisco, CA",
      latitude: 37.7749,
      longitude: -122.4194,
      country: "USA",
      region: "California",
    },
    coords: "37.7749° N, 122.4194° W",
    camera: "Sony α7 IV • 35mm f/1.8",
    lens: "1/320s • f/2.8 • ISO 100",
    content: "A gentle breeze and soft sunlight rolling over the coastal bluffs. Took a slow hour away from digital screens to simply observe the waves crashing in steady rhythm against the rocks and write down three things I am genuinely grateful for.",
    paragraphs: [
      "A gentle breeze and soft sunlight rolling over the coastal bluffs. Took a slow hour away from digital screens to simply observe the waves crashing in steady rhythm against the rocks and write down three things I am genuinely grateful for.",
      "The shoreline here has a unique quiet in the mid-afternoon. Gulls bank against the onshore winds while families walk down near the surf line. As the light angled lower, golden highlights danced on the foam.",
      "Walking back along the coastal trail, my breath deepened and the tension from the week dissipated completely. Being near moving water always restores perspective."
    ],
    quote: "The ocean has a way of dissolving the mental clutter of the week into pure, rhythmic presence.",
    secondaryPhotos: [
      { url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80", caption: "Coastal Bluffs & Wildflowers" },
      { url: "https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=600&q=80", caption: "Pacific Tide Pool Reflection" }
    ],
    tags: ["#calm", "#gratitude", "#nature", "#shoreline"],
    photos: [
      "https://images.unsplash.com/photo-1506146332389-18140dc7b2fb?auto=format&fit=crop&w=1200&q=80"
    ],
    imageCaption: "Pacific Coastal Bluffs at Ocean Beach",
    voiceMemo: {
      id: "audio-1",
      title: "Pacific Shoreline Waves & Evening Thoughts",
      durationSeconds: 165,
      transcript: "The afternoon breeze through the window smelled of fresh eucalyptus. Sat down with a warm cup of herbal tea to pause and appreciate the quiet rhythm of today. The ocean waves crashing in steady rhythm against the rocks dissolve the mental clutter of the week into pure, rhythmic presence.",
      waveformSpectrum: [20, 45, 60, 30, 75, 90, 65, 40, 80, 100, 70, 50, 85, 60, 40, 55, 70, 95, 80, 45, 30, 65, 85, 50, 35, 60, 80, 95, 75, 40, 25, 50],
      confidenceScore: 0.98,
      createdAt: "2026-10-20T14:15:00Z"
    },
    audio: {
      id: "audio-1",
      title: "Pacific Shoreline Waves & Evening Thoughts",
      duration: "02:45",
      totalSeconds: 165,
      waveformSpectrum: [20, 45, 60, 30, 75, 90, 65, 40, 80, 100, 70, 50, 85, 60, 40, 55, 70, 95, 80, 45, 30, 65, 85, 50, 35, 60, 80, 95, 75, 40, 25, 50],
    }
  },
  {
    id: "entry-7",
    userId: "user-1",
    title: "Morning Fog at Embarcadero",
    entryDate: "2026-10-18T07:15:00Z",
    createdAt: "2026-10-18T07:15:00Z",
    updatedAt: "2026-10-18T07:15:00Z",
    isEncrypted: true,
    isFavorite: true,
    moodScore: 4,
    moodLabel: "☕ Quiet Contemplation",
    weather: {
      temperatureC: 15,
      condition: "Cool Fog",
      icon: "🌫️",
    },
    weatherDetailed: "15°C Morning Sea Fog",
    location: {
      name: "San Francisco, CA",
      latitude: 37.7955,
      longitude: -122.3937,
      country: "USA",
      region: "California",
    },
    coords: "37.7955° N, 122.3937° W",
    camera: "Leica Q2 • 28mm f/1.7",
    lens: "1/250s • f/2.8 • ISO 200",
    content: "Watching the Bay Bridge emerge from the morning fog with hot espresso. The ferry horns sounded distant and calming across the harbor.",
    paragraphs: [
      "Early morning walk along the Embarcadero before the city awakened. The thick Pacific fog hung low beneath the Bay Bridge spans, turning the harbor into a monochrome watercolor.",
      "Found a quiet wooden bench near Pier 7 with a warm double espresso. Ferry horns sounded at steady intervals, muffled by the mist.",
      "San Francisco in the early morning has a timeless, introspective beauty that always clears my head."
    ],
    quote: "The city in morning fog is a sanctuary of quiet anticipation.",
    secondaryPhotos: [
      { url: "https://images.unsplash.com/photo-1521747116042-5a810fda9664?auto=format&fit=crop&w=600&q=80", caption: "Pier 7 View" },
      { url: "https://images.unsplash.com/photo-1506146332389-18140dc7b2fb?auto=format&fit=crop&w=600&q=80", caption: "Embarcadero Sunrise" }
    ],
    tags: ["#sanfrancisco", "#calm", "#morning", "#travel"],
    photos: [
      "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=1200&q=80"
    ],
    imageCaption: "Bay Bridge emerging from morning sea mist"
  },
  {
    id: "entry-2",
    userId: "user-1",
    title: "Morning Mist in the Bamboo Forest",
    entryDate: "2026-10-18T08:40:00Z",
    createdAt: "2026-10-18T08:40:00Z",
    updatedAt: "2026-10-18T08:40:00Z",
    isEncrypted: true,
    isFavorite: true,
    moodScore: 5,
    moodLabel: "🎋 Stillness & Wonder",
    weather: {
      temperatureC: 16,
      condition: "Fresh Morning",
      icon: "🍃",
    },
    weatherDetailed: "16°C Fresh Morning Mist",
    location: {
      name: "Kyoto, Japan",
      latitude: 35.0116,
      longitude: 135.7681,
      country: "Japan",
      region: "Kansai",
    },
    coords: "35.0116° N, 135.7681° E",
    camera: "Fujifilm X-T5 • 23mm f/1.4",
    lens: "1/160s • f/2.0 • ISO 320",
    content: "Arrived at sunrise. The gentle clacking of the bamboo stalks in the wind creates an organic chime that slows the heart rate instantly. Found a small wooden bench to sit in quiet presence.",
    paragraphs: [
      "Arrived at sunrise before the early travelers gathered. The morning mist clung low between the emerald culms, diffusing the first dawn rays into soft shafts of ambient light.",
      "The gentle clacking of the bamboo stalks in the mountain wind creates an organic chime that slows the heart rate instantly. Found a small weathered wooden bench tucked off the stone path to sit in quiet presence.",
      "Every breath felt clean and damp with the scent of cedar and wet moss. I sat for forty minutes without touching my phone, letting the forest wash away the fatigue of yesterday's transit."
    ],
    quote: "The wind through the stalks sounds like a chime made by nature itself, quieting every racing thought.",
    secondaryPhotos: [
      { url: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=600&q=80", caption: "Morning Light on Bamboo Canopy" },
      { url: "https://images.unsplash.com/photo-1492571350019-22de08371fd3?auto=format&fit=crop&w=600&q=80", caption: "Zen Garden Stone Path" }
    ],
    tags: ["#travel", "#kyoto", "#mindfulness", "#zen"],
    photos: [
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80"
    ],
    imageCaption: "Arashiyama Bamboo Grove at Dawn"
  },
  {
    id: "entry-3",
    userId: "user-1",
    title: "Golden Hour Notebook Sketches",
    entryDate: "2026-09-28T18:45:00Z",
    createdAt: "2026-09-28T18:45:00Z",
    updatedAt: "2026-09-28T18:45:00Z",
    isEncrypted: true,
    isFavorite: false,
    moodScore: 4,
    moodLabel: "✨ Inspired / Serene",
    weather: {
      temperatureC: 19,
      condition: "Soft Autumn",
      icon: "⛅",
    },
    weatherDetailed: "19°C Mild & Golden Hour",
    location: {
      name: "Paris, France",
      latitude: 48.8566,
      longitude: 2.3522,
      country: "France",
      region: "Île-de-France",
    },
    coords: "48.8566° N, 2.3522° E",
    camera: "Leica Q2 • 28mm f/1.7",
    lens: "1/500s • f/4.0 • ISO 200",
    content: "Watching riverboats drift by along the Seine. The soft honey-colored stone facades reflect the warm autumn light beautifully. Finished sketching a small archway in my notebook.",
    paragraphs: [
      "The late afternoon sun turned the Seine into a ribbon of molten bronze. Sitting along the quai near Île de la Cité, I opened my linen-bound notebook and began loose sketches of the limestone arches spanning the river. There is an unspoken stillness that settles over the city when the harsh daylight yields to the golden hour.",
      "A lone riverboat glided silently beneath the Pont Neuf, leaving gentle ripples that caught the dying amber rays. Several pedestrians paused along the stone balustrade, not to rush toward dinner, but simply to watch the light change across Notre-Dame’s reconstructed silhouette. I mixed a wash of burnt sienna and pale indigo to capture the soft shadows under the bridge before setting down my brush.",
      "Moments like this remind me why private journaling matters so much in a hyper-connected world. It creates an intimate sanctuary where raw impressions aren’t broadcast or judged, but safely preserved in quiet gratitude."
    ],
    quote: "The city slows down when you look at it through ink and paper. Every archway and rippling reflection becomes an invitation to stay still.",
    secondaryPhotos: [
      { url: "https://images.unsplash.com/photo-1509356843151-3e7d96241e11?auto=format&fit=crop&w=600&q=80", caption: "Ink & Wash Studies" },
      { url: "https://images.unsplash.com/photo-1520939817895-060bdef4dc1b?auto=format&fit=crop&w=600&q=80", caption: "Quai Saint-Michel View" }
    ],
    tags: ["#travel", "#art", "#paris", "#sunset", "#mindfulness"],
    photos: [
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80"
    ],
    imageCaption: "Golden Hour Glow along the Seine Riverbanks"
  },
  {
    id: "entry-5",
    userId: "user-1",
    title: "Nordic Fjord Reflections & Aurora",
    entryDate: "2026-09-10T21:45:00Z",
    createdAt: "2026-09-10T21:45:00Z",
    updatedAt: "2026-09-10T21:45:00Z",
    isEncrypted: true,
    isFavorite: true,
    moodScore: 5,
    moodLabel: "🌌 Wonder & Awe",
    weather: {
      temperatureC: 4,
      condition: "Crisp Arctic",
      icon: "🌌",
    },
    weatherDetailed: "4°C Crisp & Clear Arctic Sky",
    location: {
      name: "Tromsø, Norway",
      latitude: 69.6492,
      longitude: 18.9553,
      country: "Norway",
      region: "Troms",
    },
    coords: "69.6492° N, 18.9553° E",
    camera: "Nikon Z6 II • 24-70mm f/2.8",
    lens: "4.0s • f/2.8 • ISO 1600",
    content: "Standing at the edge of the glassy fjord under emerald ribbons weaving through the arctic night. The stillness is unlike anything else.",
    paragraphs: [
      "Standing at the edge of the glassy fjord under emerald ribbons weaving through the arctic night. The water was so still it mirrored the constellations and glowing green curtains with crystal clarity.",
      "The temperature dropped well below freezing, but wrapped in wool blankets with a thermos of spiced tea, time seemed to halt. There were no sirens, no notifications, only the sound of gentle water lapping on arctic pebbles.",
      "A profound sense of smallness and gratitude filled the night. Nature needs no commentary; it simply commands reverence."
    ],
    quote: "Under the emerald green ribbons of the aurora, the stillness of the arctic night feels sacred.",
    secondaryPhotos: [
      { url: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=600&q=80", caption: "Reflected Aurora Ribbons" },
      { url: "https://images.unsplash.com/photo-1483921020237-2ff51e8e4b22?auto=format&fit=crop&w=600&q=80", caption: "Snow Covered Wooden Cabin" }
    ],
    tags: ["#travel", "#nordic", "#nature", "#aurora"],
    photos: [
      "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80"
    ],
    imageCaption: "Northern Lights dance over Ersfjordbotn"
  },
  {
    id: "entry-6",
    userId: "user-1",
    title: "Coastal Highway Cliff Shadows",
    entryDate: "2026-08-24T16:10:00Z",
    createdAt: "2026-08-24T16:10:00Z",
    updatedAt: "2026-08-24T16:10:00Z",
    isEncrypted: true,
    isFavorite: false,
    moodScore: 4,
    moodLabel: "🌊 Cinematic Freedom",
    weather: {
      temperatureC: 22,
      condition: "Ocean Fog",
      icon: "🌊",
    },
    weatherDetailed: "22°C Coastal Fog & Sunbreaks",
    location: {
      name: "Big Sur, CA",
      latitude: 36.2704,
      longitude: -121.8081,
      country: "USA",
      region: "California",
    },
    coords: "36.2704° N, 121.8081° W",
    camera: "Canon EOS R5 • 50mm f/1.2",
    lens: "1/1000s • f/2.2 • ISO 100",
    content: "Winding down Highway 1 with ocean mist drifting across the redwoods. Golden light slicing across the Pacific swells.",
    paragraphs: [
      "Winding down Highway 1 with ocean mist drifting across the coastal redwoods. The Pacific opened up in sweeping vistas around every hairpin turn, with breakers crashing hundreds of feet below.",
      "Pulled over at a turnout overlooking Bixby Bridge. The fog rolled in waves across the canyons, catching late afternoon sunbeams that turned the mist golden.",
      "Nothing compares to California's rugged coast for clearing mental cobwebs and reigniting artistic inspiration."
    ],
    quote: "Highway 1 bends between ancient redwoods and crashing Pacific surf, pure cinematic freedom.",
    secondaryPhotos: [
      { url: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=600&q=80", caption: "Bixby Canyon View" }
    ],
    tags: ["#california", "#roadtrip", "#ocean", "#film"],
    photos: [
      "https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=1200&q=80"
    ],
    imageCaption: "Highway 1 coastal ridge near Big Sur"
  }
];

export const INITIAL_MEDIA_ITEMS: MediaItem[] = [
  {
    id: "media-entry-1",
    entryId: "entry-1",
    url: "https://images.unsplash.com/photo-1506146332389-18140dc7b2fb?auto=format&fit=crop&w=1200&q=80",
    thumbnailUrl: "https://images.unsplash.com/photo-1506146332389-18140dc7b2fb?auto=format&fit=crop&w=600&q=80",
    mediaType: "image",
    title: "San Francisco Ferry Building & Bay Sunset",
    locationName: "San Francisco, CA",
    coordinates: { latitude: 37.7749, longitude: -122.4194 },
    cameraModel: "Sony α7 IV",
    lensModel: "35mm f/1.8 • 1/320s • ISO 100",
    dateCaptured: "2026-10-20T14:15:00Z",
    isFavorite: true
  },
  {
    id: "media-entry-2",
    entryId: "entry-2",
    url: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
    thumbnailUrl: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80",
    mediaType: "image",
    title: "Kyoto Gion Historic Street Sunset",
    locationName: "Kyoto, Japan",
    coordinates: { latitude: 35.0116, longitude: 135.7681 },
    cameraModel: "Fujifilm X-T5",
    lensModel: "23mm f/1.4 • 1/160s • ISO 320",
    dateCaptured: "2026-10-18T08:40:00Z",
    isFavorite: true
  },
  {
    id: "media-entry-3",
    entryId: "entry-3",
    url: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80",
    thumbnailUrl: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80",
    mediaType: "image",
    title: "Paris Eiffel Tower & Seine River Sunset",
    locationName: "Paris, France",
    coordinates: { latitude: 48.8566, longitude: 2.3522 },
    cameraModel: "Leica Q2",
    lensModel: "28mm f/1.7 • 1/500s • ISO 200",
    dateCaptured: "2026-09-28T18:45:00Z",
    isFavorite: false
  },
  {
    id: "media-entry-5",
    entryId: "entry-5",
    url: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80",
    thumbnailUrl: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=600&q=80",
    mediaType: "image",
    title: "Arctic Fjord Emerald Aurora",
    locationName: "Tromsø, Norway",
    coordinates: { latitude: 69.6492, longitude: 18.9553 },
    cameraModel: "Nikon Z6 II",
    lensModel: "24-70mm f/2.8 • 4.0s • ISO 1600",
    dateCaptured: "2026-09-10T21:45:00Z",
    isFavorite: true
  },
  {
    id: "media-entry-6",
    entryId: "entry-6",
    url: "https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=1200&q=80",
    thumbnailUrl: "https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=600&q=80",
    mediaType: "image",
    title: "Highway 1 Coastal Bluffs & Tidepools",
    locationName: "Big Sur, CA",
    coordinates: { latitude: 36.2704, longitude: -121.8081 },
    cameraModel: "Canon EOS R5",
    lensModel: "50mm f/1.2 • 1/1000s • ISO 100",
    dateCaptured: "2026-08-24T16:10:00Z",
    isFavorite: false
  },
  {
    id: "media-entry-7",
    entryId: "entry-7",
    url: "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=1200&q=80",
    thumbnailUrl: "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=600&q=80",
    mediaType: "image",
    title: "Embarcadero Bay Bridge Morning Mist",
    locationName: "San Francisco, CA",
    coordinates: { latitude: 37.7955, longitude: -122.3937 },
    cameraModel: "Leica Q2",
    lensModel: "28mm f/1.7 • 1/250s • ISO 200",
    dateCaptured: "2026-10-18T07:15:00Z",
    isFavorite: true
  }
];
