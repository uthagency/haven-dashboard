import React, { useEffect, useState } from 'react';
import { Track, clamp, formatMusicTime } from '../utils/havenLogic';
import {
  MusicNoteIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PrevIcon,
} from './Icons';

interface MusicPlayerProps {
  track: Track;
  trackIndex: number;
  elapsedSec: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (sec: number) => void;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({
  track,
  trackIndex,
  elapsedSec,
  isPlaying,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [track.id]);

  const progressPct = clamp((elapsedSec / (track.durationSec || 1)) * 100, 0, 100);

  const handleBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = clamp((e.clientX - rect.left) / (rect.width || 1), 0, 1);
    onSeek(Math.round(ratio * track.durationSec));
  };

  return (
    <section
      aria-label="Music player"
      className="card-music card-slot inner-card p-[1.6rem] flex items-center gap-[2rem]"
    >
      {/* 15rem Album Art with clip-path wipe on track change */}
      <div className="music-art-box relative w-[15rem] h-[15rem] rounded-[2rem] overflow-hidden shrink-0 bg-gradient-to-br from-[#35443c] to-[#1a221d] border border-white/14 shadow-[0_1rem_2.4rem_rgba(12,14,10,0.3)]">
        {!imgError ? (
          <img
            key={`${track.id}-${trackIndex}`}
            src={track.cover}
            alt={`${track.title} by ${track.artist} album cover`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="art-wipe w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white/60">
            <MusicNoteIcon className="w-[3.4rem] h-[3.4rem]" />
          </div>
        )}
      </div>

      {/* Right info & controls */}
      <div className="flex-1 min-w-0 h-full flex flex-col justify-between py-[0.2rem]">
        {/* Top chip + time */}
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-[0.6rem] px-[0.9rem] py-[0.38rem] rounded-full bg-white/10 border border-white/14 shrink-0 whitespace-nowrap">
            <span
              className="w-[2rem] h-[2rem] rounded-full flex items-center justify-center text-[#163832] shrink-0"
              style={{ background: 'var(--grad)' }}
            >
              <MusicNoteIcon className="w-[1.1rem] h-[1.1rem]" />
            </span>
            <span className="text-[1.2rem] font-semibold text-white/90 whitespace-nowrap">
              Now Playing
            </span>
            {/* 3-bar equalizer */}
            <span
              aria-hidden="true"
              className={`flex items-end gap-[0.22rem] h-[1.1rem] ml-[0.1rem] ${
                isPlaying ? '' : 'eq-paused'
              }`}
            >
              <span className="eq-bar eq-bar-1 w-[0.24rem] h-[1rem] rounded-full bg-[#8ef0d6]" />
              <span className="eq-bar eq-bar-2 w-[0.24rem] h-[1rem] rounded-full bg-[#e3fbb0]" />
              <span className="eq-bar eq-bar-3 w-[0.24rem] h-[1rem] rounded-full bg-[#3cc4b4]" />
            </span>
          </div>

          <span className="text-[1.25rem] font-semibold text-white/70 tabular-nums whitespace-nowrap">
            {formatMusicTime(elapsedSec)} / {formatMusicTime(track.durationSec)}
          </span>
        </div>

        {/* Rolling title & artist */}
        <div key={`track-meta-${track.id}`} className="title-roll min-w-0">
          <h3 className="text-[2.2rem] font-semibold leading-tight text-white truncate">
            {track.title}
          </h3>
          <p className="text-[1.35rem] font-medium text-white/62 truncate mt-[0.15rem]">
            {track.artist}
          </p>
        </div>

        {/* Progress bar & transport controls */}
        <div className="flex flex-col gap-[1rem]">
          <div
            role="slider"
            tabIndex={0}
            aria-label="Track progress"
            aria-valuemin={0}
            aria-valuemax={track.durationSec}
            aria-valuenow={Math.round(elapsedSec)}
            onClick={handleBarClick}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                onSeek(clamp(elapsedSec + 5, 0, track.durationSec));
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                onSeek(clamp(elapsedSec - 5, 0, track.durationSec));
              }
            }}
            className="w-full h-[0.48rem] rounded-full bg-white/18 cursor-pointer overflow-hidden group"
          >
            <div
              className="h-full rounded-full transition-[width] duration-300 ease-linear"
              style={{
                width: `${progressPct}%`,
                background: 'var(--grad)',
              }}
            />
          </div>

          <div className="flex items-center justify-center gap-[1.8rem]">
            <button
              type="button"
              aria-label="Previous track"
              onClick={onPrev}
              className="w-[3.4rem] h-[3.4rem] rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/12 cursor-pointer transition-colors"
            >
              <PrevIcon className="w-[1.6rem] h-[1.6rem]" />
            </button>

            <button
              type="button"
              aria-label={isPlaying ? 'Pause music' : 'Play music'}
              onClick={onTogglePlay}
              className="w-[4.2rem] h-[4.2rem] rounded-full bg-white text-[#1b1d19] flex items-center justify-center shadow-[0_0.6rem_1.8rem_rgba(12,14,10,0.25)] hover:scale-105 cursor-pointer transition-transform duration-200"
            >
              {isPlaying ? (
                <PauseIcon className="w-[1.6rem] h-[1.6rem]" />
              ) : (
                <PlayIcon className="w-[1.6rem] h-[1.6rem] ml-[0.15rem]" />
              )}
            </button>

            <button
              type="button"
              aria-label="Next track"
              onClick={onNext}
              className="w-[3.4rem] h-[3.4rem] rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/12 cursor-pointer transition-colors"
            >
              <NextIcon className="w-[1.6rem] h-[1.6rem]" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
