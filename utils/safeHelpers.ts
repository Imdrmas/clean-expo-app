// src/utils/safeHelpers.ts
/**
 * Get valid tracks from album - filters out null/undefined tracks
 */
export const getValidTracks = (album: any): any[] => {
  if (!album || typeof album !== "object") return [];

  const tracks = safeArray(album.tracks);
  return tracks.filter((t: any) => t && typeof t === "object" && t !== null);
};
export const safeValue = <T, F>(
  val: T | null | undefined,
  fallback: F,
): T | F => {
  return val !== null && val !== undefined ? val : fallback;
};
/**
 * Safe array helper - ensures we always have an array
 */
export const safeArray = <T>(arr: any, fallback: T[] = []): T[] => {
  return Array.isArray(arr) ? arr : fallback;
};

// Export all helpers as a single object for convenience
const SafeHelpers = {
  value: safeValue,
  tracks: getValidTracks,
  array: safeArray,
};

export default SafeHelpers;
