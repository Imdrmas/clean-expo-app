export interface Track {
  id: string;
  title: string;
  duration: number;
  url?: string;
  artist?: string;
  lyrics?: string;
  path?: string;
  source?: string;
  albumId?: string;
  albumTitle?: string;
  albumImage?: string;
  trackNumber?: number;
  poet?: string;
  composition?: string;
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  artistName?: string;
  source: string;
  imageUrl?: string;
  coverImage?: string;
  artwork?: string;
  year?: number;
  tracks: Track[];
  description?: string;
  trackCount?: number;
  releaseDate?: string;
  isFeatured?: boolean;
  image?: string;
  cover?: string;
  thumbnail?: string;
  backgroundColor?: string;
  released?: string | number;
  poet?: string;
  composition?: string;
}

export interface AlbumsResponse {
  albums: Album[];
  hasMore: boolean;
  nextPage: number;
  total: number;
}
interface Card {
  id: string;
  imageUrl: string;
  route: string;
  title: string;
  description: string;
  cardHeight: number;
}
