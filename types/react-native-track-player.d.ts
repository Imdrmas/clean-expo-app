declare module "react-native-track-player" {
  export enum AppKilledPlaybackBehavior {
    StopPlaybackAndRemoveNotification = 0,
    ContinuePlayback = 1,
  }

  export enum Capability {
    Play = 0,
    Pause = 1,
    SkipToNext = 2,
    SkipToPrevious = 3,
    SeekTo = 4,
  }

  export enum Event {
    PlaybackState = "playback-state",
    PlaybackProgressUpdated = "playback-progress-updated",
    PlaybackQueueEnded = "playback-queue-ended",
    PlaybackActiveTrackChanged = "playback-active-track-changed",
    RemotePlay = "remote-play",
    RemotePause = "remote-pause",
    RemoteStop = "remote-stop",
    RemoteNext = "remote-next",
    RemotePrevious = "remote-previous",
    RemoteSeek = "remote-seek",
    RemoteDuck = "remote-duck",
  }

  export enum RepeatMode {
    Off = 0,
    Track = 1,
    Queue = 2,
  }

  export enum State {
    None = 0,
    Ready = 1,
    Playing = 2,
    Paused = 3,
    Stopped = 4,
    Buffering = 5,
    Loading = 6,
    Error = 7,
    Ended = 8,
  }

  export type Track = {
    id?: string;
    url?: string;
    title?: string;
    artist?: string;
    album?: string;
    artwork?: string;
    duration?: number;
    headers?: Record<string, string>;
    [key: string]: unknown;
  };

  export type PlaybackEvent = {
    type: Event;
    state?: State;
    position?: number;
    duration?: number;
    track?: Track;
    index?: number;
    [key: string]: unknown;
  };

  export function useTrackPlayerEvents(
    events: Event[],
    callback: (event: PlaybackEvent) => void | Promise<void>,
  ): void;

  const TrackPlayer: {
    setupPlayer(options?: Record<string, unknown>): Promise<void>;
    updateOptions(options?: Record<string, unknown>): Promise<void>;
    registerPlaybackService(serviceFactory: () => Promise<void>): void;
    addEventListener(
      event: Event | string,
      listener: (event: any) => void,
    ): () => void;
    removeEventListener(
      event: Event | string,
      listener: (event: any) => void,
    ): void;
    setShuffleMode(enabled: boolean): Promise<void>;
    setRepeatMode(mode: RepeatMode): Promise<void>;
    setVolume(volume: number): Promise<void>;
    reset(): Promise<void>;
    add(tracks: Track[]): Promise<void>;
    skip(index: number): Promise<void>;
    play(): Promise<void>;
    pause(): Promise<void>;
    stop(): Promise<void>;
    seekTo(position: number): Promise<void>;
    getState(): Promise<State>;
    getQueue(): Promise<Track[]>;
    getActiveTrackIndex(): Promise<number | null>;
    getActiveTrack(): Promise<Track | null>;
    getCurrentTrack(): Promise<number | null>;
    getProgress(): Promise<{
      position: number;
      duration: number;
      buffered: number;
    }>;
    getPlaybackState(): Promise<{ state: State }>;
    skipToNext(): Promise<void>;
    skipToPrevious(): Promise<void>;
    getPosition(): Promise<number>;
    getDuration(): Promise<number>;
    getVolume(): Promise<number>;
    setRate(rate: number): Promise<void>;
    getRate(): Promise<number>;
    updateMetadataForTrack(index: number, metadata: Track): Promise<void>;
  };

  export default TrackPlayer;
}
