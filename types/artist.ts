export interface Artist {
  id: string;
  name: string;
  imageUrl: string;
  coverImage?: string;
  followers: number;
  monthlyListeners?: number;
  topTracks?: number;
  isVerified?: boolean;
  genres: string[];
  bio?: string;
  email?: string;
  website?: string;
  albumCount?: number;
  trackCount?: number;
  image?: any; // For backward compatibility with older data
  socialLinks?: {
    instagram?: string;
    twitter?: string;
    facebook?: string;
    youtube?: string;
  };
  popularSongs?: {
    id: string;
    title: string;
    duration: number;
    plays: number;
  }[];
  albums?: {
    id: string;
    title: string;
    year: number;
    imageUrl: string;
  }[];
  concerts?: {
    id: string;
    city: string;
    date: string;
    venue: string;
    ticketsAvailable: boolean;
  }[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ArtistsResponse {
  artists: Artist[];
  hasMore: boolean;
  nextPage: number;
  total: number;
  currentPage?: number;
}

export interface ArtistFilters {
  genre?: string;
  searchQuery?: string;
  sortBy?: "name" | "followers" | "monthlyListeners" | "recent";
  sortOrder?: "asc" | "desc";
}

export interface ArtistStats {
  totalArtists: number;
  totalFollowers: number;
  verifiedArtists: number;
  genresCount: Record<string, number>;
}

export interface CreateArtistDTO {
  name: string;
  imageUrl: string;
  coverImage?: string;
  genres: string[];
  bio?: string;
  email?: string;
  website?: string;
  socialLinks?: {
    instagram?: string;
    twitter?: string;
    facebook?: string;
    youtube?: string;
  };
}

export interface UpdateArtistDTO extends Partial<CreateArtistDTO> {
  id: string;
}
