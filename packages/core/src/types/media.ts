export interface MediaItem {
  id: string;
  entryId?: string;
  url: string;
  thumbnailUrl?: string;
  mediaType: 'image' | 'video' | 'audio';
  title?: string;
  locationName?: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  cameraModel?: string;
  lensModel?: string;
  exposureInfo?: string;
  dateCaptured: string;
  isFavorite: boolean;
}
