// src/services/trackPlayerService.ts
import TrackPlayer, {
  State,
  Event,
  useTrackPlayerEvents,
  AppKilledPlaybackBehavior,
  Capability,
  RepeatMode,
} from "react-native-track-player";
import type { Track } from "react-native-track-player";

// ============================================================================
// Re-export everything for convenience
// ============================================================================

export type { Track };
export {
  State,
  Event,
  AppKilledPlaybackBehavior,
  Capability,
  RepeatMode,
  useTrackPlayerEvents,
};

// ============================================================================
// Initialization
// ============================================================================

let isPlayerSetup = false;

/**
 * Initialize the track player with background mode and capabilities
 */
export async function setupPlayer(): Promise<boolean> {
  if (isPlayerSetup) {
    return true;
  }

  try {
    await TrackPlayer.setupPlayer({
      autoHandleInterruptions: true,
    });

    await TrackPlayer.updateOptions({
      android: {
        appKilledPlaybackBehavior: AppKilledPlaybackBehavior.ContinuePlayback,
        alwaysShowNotification: true,
      },
      capabilities: [
        Capability.Play,
        Capability.Pause,
        Capability.SkipToNext,
        Capability.SkipToPrevious,
        Capability.SeekTo,
      ],
      compactCapabilities: [
        Capability.Play,
        Capability.Pause,
        Capability.SkipToNext,
        Capability.SkipToPrevious,
      ],
      notificationCapabilities: [
        Capability.Play,
        Capability.Pause,
        Capability.SkipToNext,
        Capability.SkipToPrevious,
      ],
      progressUpdateEventInterval: 1,
    });

    isPlayerSetup = true;
    return true;
  } catch (error) {
    console.error("[TrackPlayer] Setup error:", error);
    return false;
  }
}

// ============================================================================
// Simple wrapper for TrackPlayer (just re-exports with error handling)
// ============================================================================

export const TrackPlayerAPI = {
  // Queue Management
  async add(tracks: Track | Track[]): Promise<void> {
    try {
      await TrackPlayer.add(Array.isArray(tracks) ? tracks : [tracks]);
    } catch (error) {
      console.error("[TrackPlayer] Add error:", error);
      throw error;
    }
  },

  async getQueue(): Promise<Track[]> {
    try {
      return await TrackPlayer.getQueue();
    } catch (error) {
      console.error("[TrackPlayer] Get queue error:", error);
      return [];
    }
  },

  async getActiveTrack(): Promise<Track | undefined> {
    try {
      return (await TrackPlayer.getActiveTrack()) ?? undefined;
    } catch (error) {
      console.error("[TrackPlayer] Get active track error:", error);
      return undefined;
    }
  },

  async getActiveTrackIndex(): Promise<number | undefined> {
    try {
      const index = await TrackPlayer.getActiveTrackIndex();
      return index ?? undefined;
    } catch (error) {
      console.error("[TrackPlayer] Get active track index error:", error);
      return undefined;
    }
  },

  // Alias for compatibility
  async getCurrentTrack(): Promise<Track | undefined> {
    return this.getActiveTrack();
  },

  // Playback Control
  async play(): Promise<void> {
    try {
      await TrackPlayer.play();
    } catch (error) {
      console.error("[TrackPlayer] Play error:", error);
    }
  },

  async pause(): Promise<void> {
    try {
      await TrackPlayer.pause();
    } catch (error) {
      console.error("[TrackPlayer] Pause error:", error);
    }
  },

  async stop(): Promise<void> {
    try {
      await TrackPlayer.stop();
    } catch (error) {
      console.error("[TrackPlayer] Stop error:", error);
    }
  },

  async reset(): Promise<void> {
    try {
      await TrackPlayer.reset();
    } catch (error) {
      console.error("[TrackPlayer] Reset error:", error);
    }
  },

  // Navigation
  async skipToNext(): Promise<void> {
    try {
      await TrackPlayer.skipToNext();
    } catch (error) {
      console.error("[TrackPlayer] Skip to next error:", error);
    }
  },

  async skipToPrevious(): Promise<void> {
    try {
      await TrackPlayer.skipToPrevious();
    } catch (error) {
      console.error("[TrackPlayer] Skip to previous error:", error);
    }
  },

  async skip(index: number): Promise<void> {
    try {
      await TrackPlayer.skip(index);
    } catch (error) {
      console.error("[TrackPlayer] Skip error:", error);
    }
  },

  // Seeking
  async seekTo(position: number): Promise<void> {
    try {
      await TrackPlayer.seekTo(position);
    } catch (error) {
      console.error("[TrackPlayer] Seek error:", error);
    }
  },

  async getProgress(): Promise<{
    position: number;
    duration: number;
    buffered: number;
  }> {
    try {
      return await TrackPlayer.getProgress();
    } catch (error) {
      console.error("[TrackPlayer] Get progress error:", error);
      return { position: 0, duration: 0, buffered: 0 };
    }
  },

  async getPosition(): Promise<number> {
    try {
      const progress = await TrackPlayer.getProgress();
      return progress.position;
    } catch {
      return 0;
    }
  },

  async getDuration(): Promise<number> {
    try {
      const progress = await TrackPlayer.getProgress();
      return progress.duration;
    } catch {
      return 0;
    }
  },

  // Modes
  async setRepeatMode(mode: RepeatMode): Promise<void> {
    try {
      await TrackPlayer.setRepeatMode(mode);
    } catch {
      console.error("[TrackPlayer] Set repeat mode error");
    }
  },

  async setShuffleMode(enabled: boolean): Promise<void> {
    try {
      // Check if player has queue before setting shuffle
      const queue = await TrackPlayer.getQueue();
      if (queue.length === 0) {
        return;
      }

      // In v5, shuffle mode is handled differently
      // Some versions use setShuffleMode, others don't have it
      if (typeof TrackPlayer.setShuffleMode === "function") {
        await TrackPlayer.setShuffleMode(enabled);
      } else {
        // If setShuffleMode doesn't exist, we need to handle shuffle manually
      }
    } catch (error) {
      console.error("[TrackPlayer] Set shuffle error:", error);
      // Don't throw - this is non-critical
    }
  },

  // Volume
  async setVolume(volume: number): Promise<void> {
    try {
      await TrackPlayer.setVolume(Math.max(0, Math.min(1, volume)));
    } catch {
      console.error("[TrackPlayer] Set volume error");
    }
  },

  // State
  async getState(): Promise<State> {
    try {
      const playbackState = await TrackPlayer.getPlaybackState();
      return playbackState.state;
    } catch {
      return State.None;
    }
  },

  async getPlaybackState(): Promise<{ state: State }> {
    try {
      return await TrackPlayer.getPlaybackState();
    } catch {
      return { state: State.None };
    }
  },

  // Metadata
  async updateMetadataForTrack(
    index: number,
    metadata: Partial<Track>,
  ): Promise<void> {
    try {
      await TrackPlayer.updateMetadataForTrack(index, metadata);
    } catch (error) {
      console.error("[TrackPlayer] Update metadata error:", error);
    }
  },

  // Remove methods that don't exist in v5
  // remove, removeUpcomingTracks, move, retry, setQueue, seekBy are removed
};

// ============================================================================
// Playback Service - CRITICAL for notification/lock screen controls
// ============================================================================

export async function PlaybackService() {
  try {
    // Remote events (from notification, lock screen, headphones)
    TrackPlayer.addEventListener(Event.RemotePlay, async () => {
      await TrackPlayer.play().catch(() => {});
    });

    TrackPlayer.addEventListener(Event.RemotePause, async () => {
      await TrackPlayer.pause().catch(() => {});
    });

    TrackPlayer.addEventListener(Event.RemoteStop, async () => {
      await TrackPlayer.stop().catch(() => {});
    });

    TrackPlayer.addEventListener(Event.RemoteNext, async () => {
      await TrackPlayer.skipToNext().catch(() => {});
    });

    TrackPlayer.addEventListener(Event.RemotePrevious, async () => {
      await TrackPlayer.skipToPrevious().catch(() => {});
    });

    TrackPlayer.addEventListener(Event.RemoteSeek, async (event) => {
      if (event?.position != null) {
        await TrackPlayer.seekTo(event.position).catch(() => {});
        await TrackPlayer.seekTo(event.position).catch(() => {});
      }
    });

    // Playback events for logging
    // Note: PlaybackError event not available in v5
  } catch (error) {
    console.error("[PlaybackService] Registration error:", error);
  }
}

export default TrackPlayerAPI;
