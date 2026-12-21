import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { BGM_PLAYLIST, type BgmTrack } from '../audio/playlist';

export type AudioState =
  | 'INACTIVE'
  | 'HOMEPAGE_BGM_PLAYING'
  | 'HOMEPAGE_BGM_PAUSED'
  | 'GAME_ACTIVE'
  | 'GAME_PAUSED'
  | 'RETURNING_TO_HOMEPAGE';

interface SavedGameAudioSnapshot {
  trackIndex: number;
  playbackPosition: number;
  wasPlaying: boolean;
}

interface AudioContextValue {
  isActive: boolean;
  audioState: AudioState;
  playlist: readonly BgmTrack[];
  currentTrack: BgmTrack;
  currentTrackIndex: number;
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  volume: number;
  isMuted: boolean;
  needsEnableSound: boolean;
  needsResumeMusic: boolean;
  savedSnapshot: SavedGameAudioSnapshot | null;
  togglePlayPause: () => void;
  nextTrack: () => void;
  previousTrack: () => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  enableSound: () => void;
  resumeMusic: () => void;
  enterGame: () => void;
  setGamePaused: (paused: boolean) => void;
  exitGame: () => void;
}

const AudioManagerContext = createContext<AudioContextValue | null>(null);

interface AudioManagerProps {
  active: boolean;
  children: ReactNode;
}

export function AudioManager({ active, children }: AudioManagerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const shouldPlayRef = useRef(true);
  const volumeRef = useRef(0.75);
  const isMutedRef = useRef(false);
  const currentTrackIndexRef = useRef(0);
  const audioStateRef = useRef<AudioState>('INACTIVE');
  const savedSnapshotRef = useRef<SavedGameAudioSnapshot | null>(null);
  const pendingSeekRef = useRef<number | null>(null);
  const prevActiveRef = useRef(false);
  const loadedTrackIndexRef = useRef<number | null>(null);

  const [audioState, setAudioState] = useState<AudioState>('INACTIVE');
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(BGM_PLAYLIST[0].durationSeconds);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolumeState] = useState(0.75);
  const [isMuted, setIsMutedState] = useState(false);
  const [needsEnableSound, setNeedsEnableSound] = useState(false);
  const [needsResumeMusic, setNeedsResumeMusic] = useState(false);
  const [savedSnapshot, setSavedSnapshot] = useState<SavedGameAudioSnapshot | null>(null);

  const currentTrack = BGM_PLAYLIST[currentTrackIndex];

  const updateAudioState = useCallback((next: AudioState) => {
    audioStateRef.current = next;
    setAudioState(next);
  }, []);

  const isGameBlockingBgm = (state: AudioState) =>
    state === 'GAME_ACTIVE' || state === 'GAME_PAUSED';

  const attemptPlay = useCallback(
    (reason: 'initial' | 'resume_from_game' | 'user_action' = 'initial') => {
      const audio = audioRef.current;
      if (!audio || !active) return;

      // Never allow homepage BGM to start while a game is active or paused.
      if (isGameBlockingBgm(audioStateRef.current)) {
        audio.pause();
        setIsPlaying(false);
        return;
      }

      audio.volume = volumeRef.current;
      audio.muted = isMutedRef.current;

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            // Re-check in case visitor entered a game before playPromise resolved.
            if (isGameBlockingBgm(audioStateRef.current)) {
              audio.pause();
              setIsPlaying(false);
              return;
            }
            setIsPlaying(true);
            setNeedsEnableSound(false);
            setNeedsResumeMusic(false);
            updateAudioState('HOMEPAGE_BGM_PLAYING');
          })
          .catch((err: unknown) => {
            const domErr = err as { name?: string } | undefined;
            if (domErr?.name === 'NotAllowedError') {
              setIsPlaying(false);
              updateAudioState('HOMEPAGE_BGM_PAUSED');
              if (reason === 'resume_from_game') {
                setNeedsResumeMusic(true);
                setNeedsEnableSound(false);
              } else {
                setNeedsEnableSound(true);
              }
            }
          });
      } else {
        setIsPlaying(true);
        setNeedsEnableSound(false);
        setNeedsResumeMusic(false);
        updateAudioState('HOMEPAGE_BGM_PLAYING');
      }
    },
    [active, updateAudioState]
  );

  // Manage track loading ONLY when active turns on or trackIndex changes.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!active) {
      audio.pause();
      setIsPlaying(false);
      prevActiveRef.current = false;
      loadedTrackIndexRef.current = null;
      updateAudioState('INACTIVE');
      return;
    }

    const justActivated = !prevActiveRef.current;
    const trackChanged = loadedTrackIndexRef.current !== currentTrackIndex;
    prevActiveRef.current = true;

    if (!justActivated && !trackChanged) {
      return;
    }

    loadedTrackIndexRef.current = currentTrackIndex;
    currentTrackIndexRef.current = currentTrackIndex;
    audio.load();

    if (pendingSeekRef.current !== null && audio.readyState >= 1) {
      audio.currentTime = pendingSeekRef.current;
      pendingSeekRef.current = null;
    }

    if (isGameBlockingBgm(audioStateRef.current)) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    if (shouldPlayRef.current) {
      attemptPlay('initial');
    } else {
      updateAudioState('HOMEPAGE_BGM_PAUSED');
    }
  }, [active, currentTrackIndex, attemptPlay, updateAudioState]);

  // Apply volume & mute preference independently without restarting playback.
  useEffect(() => {
    volumeRef.current = volume;
    isMutedRef.current = isMuted;
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = isMuted;
  }, [volume, isMuted]);

  const handleEnded = useCallback(() => {
    // Ignore any spurious ended events while a game owns audio focus.
    if (isGameBlockingBgm(audioStateRef.current)) {
      return;
    }
    shouldPlayRef.current = true;
    setCurrentTime(0);
    setCurrentTrackIndex((prev) => {
      const next = (prev + 1) % BGM_PLAYLIST.length;
      currentTrackIndexRef.current = next;
      return next;
    });
  }, []);

  const togglePlayPause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !active || isGameBlockingBgm(audioStateRef.current)) return;

    if (audio.paused) {
      shouldPlayRef.current = true;
      attemptPlay('user_action');
    } else {
      shouldPlayRef.current = false;
      audio.pause();
      setIsPlaying(false);
      updateAudioState('HOMEPAGE_BGM_PAUSED');
    }
  }, [active, attemptPlay, updateAudioState]);

  const nextTrack = useCallback(() => {
    if (!active || isGameBlockingBgm(audioStateRef.current)) return;
    shouldPlayRef.current = true;
    setCurrentTime(0);
    setCurrentTrackIndex((prev) => {
      const next = (prev + 1) % BGM_PLAYLIST.length;
      currentTrackIndexRef.current = next;
      return next;
    });
  }, [active]);

  const previousTrack = useCallback(() => {
    if (!active || isGameBlockingBgm(audioStateRef.current)) return;
    shouldPlayRef.current = true;
    setCurrentTime(0);
    setCurrentTrackIndex((prev) => {
      const next = (prev - 1 + BGM_PLAYLIST.length) % BGM_PLAYLIST.length;
      currentTrackIndexRef.current = next;
      return next;
    });
  }, [active]);

  const setVolume = useCallback((value: number) => {
    const clamped = Math.min(1, Math.max(0, value));
    setVolumeState(clamped);
    if (clamped > 0 && isMutedRef.current) {
      setIsMutedState(false);
    }
  }, []);

  const toggleMute = useCallback(() => {
    setIsMutedState((prev) => !prev);
  }, []);

  const enableSound = useCallback(() => {
    if (isGameBlockingBgm(audioStateRef.current)) return;
    shouldPlayRef.current = true;
    setIsMutedState(false);
    isMutedRef.current = false;
    if (volumeRef.current === 0) {
      setVolumeState(0.75);
      volumeRef.current = 0.75;
    }
    attemptPlay('user_action');
  }, [attemptPlay]);

  const resumeMusic = useCallback(() => {
    if (isGameBlockingBgm(audioStateRef.current)) return;
    const audio = audioRef.current;
    if (audio && savedSnapshotRef.current) {
      if (audio.readyState >= 1) {
        audio.currentTime = savedSnapshotRef.current.playbackPosition;
      }
      savedSnapshotRef.current = null;
      setSavedSnapshot(null);
    }
    shouldPlayRef.current = true;
    setNeedsResumeMusic(false);
    attemptPlay('user_action');
  }, [attemptPlay]);

  const enterGame = useCallback(() => {
    if (!active) return;
    // Prevent duplicate snapshot overwrites if already inside a game.
    if (isGameBlockingBgm(audioStateRef.current)) {
      updateAudioState('GAME_ACTIVE');
      return;
    }

    const audio = audioRef.current;
    const snapshot: SavedGameAudioSnapshot = {
      trackIndex: currentTrackIndexRef.current,
      playbackPosition: audio ? audio.currentTime : 0,
      wasPlaying: audio ? !audio.paused && shouldPlayRef.current : shouldPlayRef.current,
    };

    savedSnapshotRef.current = snapshot;
    setSavedSnapshot(snapshot);
    setCurrentTime(snapshot.playbackPosition);

    if (audio) {
      audio.pause();
    }

    setIsPlaying(false);
    setNeedsResumeMusic(false);
    updateAudioState('GAME_ACTIVE');
  }, [active, updateAudioState]);

  const setGamePaused = useCallback(
    (paused: boolean) => {
      if (!active || !isGameBlockingBgm(audioStateRef.current)) return;
      const audio = audioRef.current;
      // Keep homepage BGM strictly paused whether game is paused or resumed.
      if (audio && !audio.paused) {
        audio.pause();
      }
      setIsPlaying(false);
      updateAudioState(paused ? 'GAME_PAUSED' : 'GAME_ACTIVE');
    },
    [active, updateAudioState]
  );

  const exitGame = useCallback(() => {
    if (!active) return;
    if (!isGameBlockingBgm(audioStateRef.current)) return;

    updateAudioState('RETURNING_TO_HOMEPAGE');
    const audio = audioRef.current;
    const snapshot = savedSnapshotRef.current;

    if (!snapshot) {
      updateAudioState(shouldPlayRef.current ? 'HOMEPAGE_BGM_PLAYING' : 'HOMEPAGE_BGM_PAUSED');
      return;
    }

    // Restore exact track index without resetting playlist.
    if (currentTrackIndexRef.current !== snapshot.trackIndex) {
      pendingSeekRef.current = snapshot.playbackPosition;
      currentTrackIndexRef.current = snapshot.trackIndex;
      setCurrentTrackIndex(snapshot.trackIndex);
    } else if (audio) {
      if (audio.readyState >= 1) {
        audio.currentTime = snapshot.playbackPosition;
      } else {
        pendingSeekRef.current = snapshot.playbackPosition;
      }
    }

    setCurrentTime(snapshot.playbackPosition);

    if (snapshot.wasPlaying) {
      shouldPlayRef.current = true;
      savedSnapshotRef.current = null;
      setSavedSnapshot(null);
      attemptPlay('resume_from_game');
    } else {
      shouldPlayRef.current = false;
      savedSnapshotRef.current = null;
      setSavedSnapshot(null);
      setIsPlaying(false);
      updateAudioState('HOMEPAGE_BGM_PAUSED');
    }
  }, [active, attemptPlay, updateAudioState]);

  return (
    <AudioManagerContext.Provider
      value={{
        isActive: active,
        audioState,
        playlist: BGM_PLAYLIST,
        currentTrack,
        currentTrackIndex,
        currentTime,
        duration,
        isPlaying,
        volume,
        isMuted,
        needsEnableSound,
        needsResumeMusic,
        savedSnapshot,
        togglePlayPause,
        nextTrack,
        previousTrack,
        setVolume,
        toggleMute,
        enableSound,
        resumeMusic,
        enterGame,
        setGamePaused,
        exitGame,
      }}
    >
      <audio
        ref={audioRef}
        src={active ? currentTrack.src : undefined}
        preload={active ? 'auto' : 'none'}
        onLoadedMetadata={(e) => {
          const media = e.currentTarget;
          if (Number.isFinite(media.duration) && media.duration > 0) {
            setDuration(media.duration);
          }
          if (pendingSeekRef.current !== null) {
            media.currentTime = pendingSeekRef.current;
            pendingSeekRef.current = null;
          }
        }}
        onTimeUpdate={(e) => {
          // Do not overwrite saved position while paused inside a game.
          if (!isGameBlockingBgm(audioStateRef.current)) {
            setCurrentTime(e.currentTarget.currentTime);
          }
        }}
        onPlay={(e) => {
          // Hard guard: prevent homepage BGM playback during gameplay.
          if (isGameBlockingBgm(audioStateRef.current)) {
            e.currentTarget.pause();
            setIsPlaying(false);
            return;
          }
          setIsPlaying(true);
          setNeedsEnableSound(false);
          setNeedsResumeMusic(false);
          updateAudioState('HOMEPAGE_BGM_PLAYING');
        }}
        onPause={() => {
          setIsPlaying(false);
          if (!isGameBlockingBgm(audioStateRef.current) && active) {
            updateAudioState('HOMEPAGE_BGM_PAUSED');
          }
        }}
        onEnded={handleEnded}
      />
      {children}
    </AudioManagerContext.Provider>
  );
}

export function useAudioManager(): AudioContextValue {
  const ctx = useContext(AudioManagerContext);
  if (!ctx) {
    throw new Error('useAudioManager must be used inside AudioManager');
  }
  return ctx;
}
