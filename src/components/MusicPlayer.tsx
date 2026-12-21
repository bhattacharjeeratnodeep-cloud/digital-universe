import { useState } from 'react';
import { useAudioManager } from './AudioManager';

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function MusicPlayer() {
  const {
    isActive,
    audioState,
    playlist,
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
  } = useAudioManager();

  const [showMobileVolume, setShowMobileVolume] = useState(false);

  if (!isActive) {
    return null;
  }

  const isInGame = audioState === 'GAME_ACTIVE' || audioState === 'GAME_PAUSED';
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  if (isInGame) {
    const savedPos = savedSnapshot ? savedSnapshot.playbackPosition : currentTime;
    return (
      <aside
        className="music-player-dock"
        aria-label="Homepage music status during gameplay"
        data-audio-state={audioState}
      >
        <div className="music-game-status-pill">
          <span className="music-paused-dot" aria-hidden="true" />
          <span>
            Castle BGM Paused • {currentTrack.title} ({formatTime(savedPos)})
          </span>
        </div>
      </aside>
    );
  }

  return (
    <aside
      className="music-player-dock"
      aria-label="Background music player"
      data-audio-state={audioState}
    >
      {needsResumeMusic && (
        <button
          type="button"
          className="enable-sound-pill"
          onClick={resumeMusic}
        >
          <span className="enable-sound-dot" aria-hidden="true" />
          RESUME MUSIC
        </button>
      )}

      {!needsResumeMusic && needsEnableSound && (
        <button
          type="button"
          className="enable-sound-pill"
          onClick={enableSound}
        >
          <span className="enable-sound-dot" aria-hidden="true" />
          ENABLE SOUND
        </button>
      )}

      <div className="music-player-shell">
        <div className="music-progress-track" aria-hidden="true">
          <div className="music-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        <div className="music-player-row">
          <div className="music-track-meta">
            <span className="music-track-index">
              {currentTrackIndex + 1}/{playlist.length}
            </span>
            <div className="music-track-titles">
              <span className="music-track-name" title={currentTrack.title}>
                {currentTrack.title}
              </span>
              <span className="music-track-time">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
          </div>

          <div className="music-controls">
            <button
              type="button"
              className="music-icon-btn"
              onClick={previousTrack}
              aria-label="Previous track"
              title="Previous track"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
              </svg>
            </button>

            <button
              type="button"
              className="music-icon-btn music-icon-btn--primary"
              onClick={togglePlayPause}
              aria-label={isPlaying ? 'Pause music' : 'Play music'}
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
                  <path d="M7 5h3.5v14H7zm6.5 0H17v14h-3.5z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>

            <button
              type="button"
              className="music-icon-btn"
              onClick={nextTrack}
              aria-label="Next track"
              title="Next track"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                <path d="M16 6h2v12h-2zm-1.5 6L6 6v12z" />
              </svg>
            </button>

            <div className="music-volume-group">
              <button
                type="button"
                className="music-icon-btn"
                onClick={toggleMute}
                aria-label={isMuted || volume === 0 ? 'Unmute music' : 'Mute music'}
                title={isMuted || volume === 0 ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? (
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                    <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.796 8.796 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                    <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
                  </svg>
                )}
              </button>

              <input
                type="range"
                className="music-volume-slider"
                min="0"
                max="1"
                step="0.01"
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                aria-label="Music volume"
              />

              <button
                type="button"
                className="music-icon-btn music-volume-toggle-mobile"
                onClick={() => setShowMobileVolume((prev) => !prev)}
                aria-label="Adjust volume"
                aria-expanded={showMobileVolume}
                title="Volume"
              >
                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
                  <path d="M12 8l-6 6 1.41 1.41L12 10.83l4.59 4.58L18 14z" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {showMobileVolume && (
          <div className="music-mobile-volume-drawer">
            <span className="music-mobile-volume-label">Volume</span>
            <input
              type="range"
              className="music-volume-slider music-volume-slider--mobile"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              aria-label="Mobile music volume"
            />
          </div>
        )}
      </div>
    </aside>
  );
}
