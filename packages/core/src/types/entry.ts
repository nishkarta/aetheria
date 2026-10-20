export type MoodScore = 1 | 2 | 3 | 4 | 5;

export interface WeatherMetadata {
  temperatureC: number;
  condition: string;
  icon: string;
}

export interface LocationMetadata {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  region?: string;
}

export interface AudioVoiceMemo {
  id: string;
  title: string;
  durationSeconds: number;
  audioBlobUrl?: string;
  storageKey?: string;
  transcript: string;
  waveformSpectrum: number[];
  confidenceScore: number;
  createdAt: string;
}

export interface JournalEntry {
  id: string;
  userId: string;
  title: string;
  content: string; // Plaintext when decrypted, ciphertext when in storage
  entryDate: string; // ISO string
  createdAt: string;
  updatedAt: string;
  moodScore: MoodScore;
  moodLabel: string;
  weather?: WeatherMetadata;
  location?: LocationMetadata;
  tags: string[];
  photos: string[];
  voiceMemo?: AudioVoiceMemo;
  isEncrypted: boolean;
  isFavorite?: boolean;
}
