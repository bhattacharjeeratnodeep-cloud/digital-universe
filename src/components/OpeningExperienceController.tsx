import { useEffect, useRef, useState } from 'react';
import { AtmosphericBackdrop } from './AtmosphericBackdrop';
import { AudioManager } from './AudioManager';
import { CASTLE_IMAGE_SRC } from './CastleBackground';
import { CastleHomepage } from './CastleHomepage';
import {
  CinematicPlayer,
  type CinematicPlayerHandle,
  type ExperienceState,
} from './CinematicPlayer';
import { GratitudeScreen } from './GratitudeScreen';
import { InvitationScreen } from './InvitationScreen';

const TRANSITION_OUT_MS = 520;
const FINAL_FRAME_HOLD_MS = 1200;

export function OpeningExperienceController() {
  const [state, setState] = useState<ExperienceState>('INVITATION');
  const [isExitingInvitation, setIsExitingInvitation] = useState(false);
  const [isExitingGratitude, setIsExitingGratitude] = useState(false);

  const playerRef = useRef<CinematicPlayerHandle | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const handoverTimerRef = useRef<number | null>(null);
  const homepageTransitionedRef = useRef(false);
  const [hasCinematicEnded, setHasCinematicEnded] = useState(false);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      if (handoverTimerRef.current !== null) {
        window.clearTimeout(handoverTimerRef.current);
      }
    };
  }, []);

  // Preload castle artwork silently once the cinematic begins so crossfade is seamless.
  useEffect(() => {
    if (state === 'CINEMATIC') {
      const img = new Image();
      img.src = CASTLE_IMAGE_SRC;
    }
    if (state === 'CASTLE_HOME') {
      document.title = "Ratno's Universe";
    }
  }, [state]);

  const handleEnter = () => {
    if (state !== 'INVITATION' || isExitingInvitation) return;
    setIsExitingInvitation(true);
    transitionTimerRef.current = window.setTimeout(() => {
      setIsExitingInvitation(false);
      setState('GRATITUDE');
    }, TRANSITION_OUT_MS);
  };

  const handleBeginJourney = () => {
    if (state !== 'GRATITUDE' || isExitingGratitude) return;
    setIsExitingGratitude(true);
    homepageTransitionedRef.current = false;
    setHasCinematicEnded(false);
    setState('CINEMATIC');
    // Invoke play synchronously inside the click gesture to keep unmuted audio allowed.
    playerRef.current?.startPlayback();
  };

  const transitionToHomepage = () => {
    if (homepageTransitionedRef.current) return;
    homepageTransitionedRef.current = true;
    if (handoverTimerRef.current !== null) {
      window.clearTimeout(handoverTimerRef.current);
      handoverTimerRef.current = null;
    }
    setState('CASTLE_HOME');
  };

  const handleVideoEnded = () => {
    setHasCinematicEnded(true);
    if (homepageTransitionedRef.current || handoverTimerRef.current !== null) return;
    // Real 'ended' event has already fired; hold the final frame briefly before castle reveal.
    handoverTimerRef.current = window.setTimeout(() => {
      handoverTimerRef.current = null;
      transitionToHomepage();
    }, FINAL_FRAME_HOLD_MS);
  };

  const handleSkipIntro = () => {
    if (homepageTransitionedRef.current) return;
    // Immediately stop the video playback and reset its state.
    playerRef.current?.stopPlayback();
    setHasCinematicEnded(true);
    transitionToHomepage();
  };

  const showOpeningAtmosphere = state === 'INVITATION' || state === 'GRATITUDE';

  return (
    <AudioManager active={state === 'CASTLE_HOME'}>
      <div className="universe-root" data-experience-state={state}>
        <AtmosphericBackdrop visible={showOpeningAtmosphere} />

        {state === 'INVITATION' && (
          <InvitationScreen onEnter={handleEnter} isExiting={isExitingInvitation} />
        )}

        {state === 'GRATITUDE' && (
          <GratitudeScreen onBeginJourney={handleBeginJourney} isExiting={isExitingGratitude} />
        )}

        {state === 'CASTLE_HOME' && <CastleHomepage />}

        {state === 'CINEMATIC' && !hasCinematicEnded && (
          <button
            type="button"
            className="celestial-button skip-intro-btn"
            onClick={handleSkipIntro}
          >
            SKIP INTRO
          </button>
        )}

        <CinematicPlayer ref={playerRef} experienceState={state} onEnded={handleVideoEnded} />
      </div>
    </AudioManager>
  );
}
