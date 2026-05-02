// Define Track type
interface Track {
  id: string;
  title: string;
  path?: string;
  url?: string;
  artist?: string;
  poet?: string;
  composition?: string;
  duration?: number | string;
}

// Define Album type
export interface Album {
  id: string;
  artist: string;
  backgroundColor: string;
  image: string;
  released: string | number;
  type: string;
  title: string;
  description?: string;
  product?: string;
  tracks: Track[];
}
