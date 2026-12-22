import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';

import { assetUrl } from '../utils/assets';

export const OPENING_VIDEO_SRC = assetUrl('/birthday_entry-compress-video-to-size.mp4');

export type ExperienceState = 'INVITATION' | 'GRATITUDE' | 'CINEMATIC' | 'CASTLE_HOME';

export interface CinematicPlayerHandle {
  startPlayback: () => void;
  stopPlayback: () => void;
}

interface CinematicPlayerProps {
  experienceState: ExperienceState;
  onEnded: () => void;
}

export const CinematicPlayer = forwardRef<CinematicPlayerHandle, CinematicPlayerProps>(
  function CinematicPlayer({ experienceState, onEnded }, ref) {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const playInFlightRef = useRef(false);
    const hasCompletedRef = useRef(false);

    const [isBuffering, setIsBuffering] = useState(true);
    const [hasStartedPlaying, setHasStartedPlaying] = useState(false);
    const [needsSoundInteraction, setNeedsSoundInteraction] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [isCrossfadeDone, setIsCrossfadeDone] = useState(false);

    const isActive = experienceState === 'CINEMATIC';
    const isLeavingToCastle = experienceState === 'CASTLE_HOME';
    const preloadMode = experienceState === 'INVITATION' ? 'none' : 'auto';

    const attemptUnmutedPlay = useCallback(() => {
      const video = videoRef.current;
      if (!video || hasCompletedRef.current || playInFlightRef.current) {
        return;
      }

      setErrorMessage(null);
      setNeedsSoundInteraction(false);

      // Enforce original unmuted audio stream before starting playback.
      video.defaultMuted = false;
      video.muted = false;
      video.volume = 1;

      if (video.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) {
        setIsBuffering(true);
      }

      playInFlightRef.current = true;
      const playPromise = video.play();

      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            playInFlightRef.current = false;
            if (hasCompletedRef.current) {
              video.pause();
              return;
            }
            // Never allow silent muted playback if the browser forced mute.
            if (video.muted || video.volume === 0) {
              video.pause();
              setNeedsSoundInteraction(true);
              setIsBuffering(false);
              return;
            }
            setHasStartedPlaying(true);
            setNeedsSoundInteraction(false);
          })
          .catch((err: unknown) => {
            playInFlightRef.current = false;
            setIsBuffering(false);

            const domErr = err as { name?: string; message?: string } | undefined;
            if (domErr?.name === 'NotAllowedError') {
              setNeedsSoundInteraction(true);
              return;
            }
            if (domErr?.name === 'AbortError') {
              return;
            }
            setErrorMessage('Unable to play the cinematic opening video. Please try again.');
          });
      } else {
        playInFlightRef.current = false;
        setHasStartedPlaying(true);
      }
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        startPlayback: attemptUnmutedPlay,
        stopPlayback: () => {
          const video = videoRef.current;
          if (video) {
            hasCompletedRef.current = true;
            playInFlightRef.current = false;
            video.pause();
            video.currentTime = 0;
            setIsBuffering(true);
            setHasStartedPlaying(false);
            setNeedsSoundInteraction(false);
            setErrorMessage(null);
          }
        },
      }),
      [attemptUnmutedPlay]
    );

    useEffect(() => {
      const video = videoRef.current;
      if (!video) return;

      video.defaultMuted = false;
      video.muted = false;
      video.volume = 1;
    }, []);

    useEffect(() => {
      if (!isLeavingToCastle) return;
      const timer = window.setTimeout(() => {
        setIsCrossfadeDone(true);
      }, 1350);
      return () => window.clearTimeout(timer);
    }, [isLeavingToCastle]);

    const handleRetry = () => {
      const video = videoRef.current;
      if (!video) return;
      setErrorMessage(null);
      setIsBuffering(true);
      video.load();
      attemptUnmutedPlay();
    };

    const handleEnded = () => {
      if (hasCompletedRef.current) return;
      hasCompletedRef.current = true;
      setIsBuffering(false);
      onEnded();
    };

    const handleError = () => {
      playInFlightRef.current = false;
      setIsBuffering(false);
      const mediaError = videoRef.current?.error;
      const codeDetail = mediaError ? ` (code ${mediaError.code})` : '';
      setErrorMessage(
        `The opening cinematic video could not be loaded or played${codeDetail}.`
      );
    };

    const stageClass = isActive
      ? 'cinema-stage--active'
      : isLeavingToCastle && !isCrossfadeDone
        ? 'cinema-stage--fading-out'
        : 'cinema-stage--dormant';

    return (
      <div
        className={`cinema-stage ${stageClass}`}
        aria-hidden={!isActive}
      >
        <video
          ref={videoRef}
          className="cinema-video"
          src={OPENING_VIDEO_SRC}
          playsInline
          preload={preloadMode}
          disableRemotePlayback
          onCanPlay={() => setIsBuffering(false)}
          onPlaying={() => {
            setIsBuffering(false);
            setHasStartedPlaying(true);
            setNeedsSoundInteraction(false);
          }}
          onWaiting={() => {
            if (isActive && !hasCompletedRef.current) {
              setIsBuffering(true);
            }
          }}
          onEnded={handleEnded}
          onError={handleError}
        />

        {isActive && isBuffering && !hasStartedPlaying && !needsSoundInteraction && !errorMessage && (
          <div className="cinema-overlay" role="status" aria-live="polite">
            <div className="cinema-spinner" aria-hidden="true" />
            <p className="cinema-status-text">Preparing your cinematic opening...</p>
          </div>
        )}

        {isActive && isBuffering && hasStartedPlaying && !needsSoundInteraction && !errorMessage && (
          <div className="cinema-overlay" role="status" aria-live="polite">
            <div className="cinema-spinner" aria-hidden="true" />
          </div>
        )}

        {isActive && needsSoundInteraction && !errorMessage && (
          <div className="cinema-overlay">
            <p className="cinema-status-text">
              Your browser paused playback so audio can be enabled directly.
            </p>
            <button type="button" className="celestial-button" onClick={attemptUnmutedPlay}>
              PLAY WITH SOUND
            </button>
          </div>
        )}

        {isActive && errorMessage && (
          <div className="cinema-overlay" role="alert">
            <div className="cinema-error-box">
              <p className="cinema-status-text">{errorMessage}</p>
              <button type="button" className="celestial-button" onClick={handleRetry}>
                RETRY
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }
);
