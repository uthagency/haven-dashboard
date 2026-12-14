import React, { useEffect, useRef, useState } from 'react';
import { ASSETS, RoomConfig, formatRecClock } from '../utils/havenLogic';

interface CameraTileProps {
  room: RoomConfig;
  expanded: boolean;
  onToggleExpand: () => void;
  wipeKey: number;
  recMode: boolean;
  recEpochMs: number;
}

export const CameraTile: React.FC<CameraTileProps> = ({
  room,
  expanded,
  onToggleExpand,
  wipeKey,
  recMode,
  recEpochMs,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [imgError, setImgError] = useState(false);
  const [clockText, setClockText] = useState(() => formatRecClock(new Date()));

  useEffect(() => {
    setImgError(false);
  }, [room.id]);

  // Tick REC clock every second (or align to recEpochMs in ?rec mode)
  useEffect(() => {
    if (recMode) {
      setClockText(formatRecClock(new Date(recEpochMs)));
      return;
    }
    setClockText(formatRecClock(new Date()));
    const timer = window.setInterval(() => {
      setClockText(formatRecClock(new Date()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [recMode, recEpochMs]);

  // Deterministic video stepping in ?rec mode
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || room.cameraType !== 'video') return;
    if (recMode) {
      vid.pause();
      if (Number.isFinite(vid.duration) && vid.duration > 0) {
        vid.currentTime = ((recEpochMs / 1000) % vid.duration);
      }
    } else {
      vid.play().catch(() => {});
    }
  }, [recMode, recEpochMs, room.cameraType]);

  return (
    <button
      type="button"
      onClick={onToggleExpand}
      aria-expanded={expanded}
      aria-label={`${expanded ? 'Dock' : 'Expand'} ${room.cameraTitle} live camera`}
      className={`card-camera card-slot inner-card overflow-hidden text-left cursor-pointer group ${
        expanded ? 'is-expanded' : ''
      }`}
    >
      {/* Fallback subtle gradient behind media */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-[#2a2e28] via-[#1f231e] to-[#161814]"
      />

      {/* Video or Ken Burns Still */}
      {room.cameraType === 'video' ? (
        <video
          ref={videoRef}
          src={ASSETS.roomVideo}
          poster={ASSETS.roomStill}
          autoPlay={!recMode}
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700"
          style={{
            transform: 'scale(1.35)',
            transformOrigin: '62% 45%',
            filter: 'contrast(1.06) saturate(1.04)',
          }}
        />
      ) : !imgError ? (
        <img
          key={room.cameraSrc}
          src={room.cameraSrc}
          alt={`${room.cameraTitle} camera feed`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="ken-burns absolute inset-0 w-full h-full object-cover"
          style={{ filter: 'contrast(1.05)' }}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-white/60 text-[1.4rem]">
          {room.cameraTitle} camera preview
        </div>
      )}

      {/* CRT scanlines */}
      <div aria-hidden="true" className="crt-scanlines absolute inset-0 pointer-events-none" />

      {/* Top and bottom gradient scrims */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[44%] pointer-events-none"
        style={{
          background: 'linear-gradient(to bottom, rgba(16,17,14,0.62) 0%, transparent 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[48%] pointer-events-none"
        style={{
          background: 'linear-gradient(to top, rgba(16,17,14,0.72) 0%, transparent 100%)',
        }}
      />

      {/* Room-switch dark clip-path wipe curtain */}
      {wipeKey > 0 && (
        <div
          key={wipeKey}
          aria-hidden="true"
          className="cam-curtain absolute inset-0 bg-[#151713] pointer-events-none z-20"
        />
      )}

      {/* Top-left Live chip */}
      <div className="absolute top-[1.6rem] left-[1.6rem] z-10 flex items-center gap-[0.7rem] px-[1.15rem] py-[0.5rem] rounded-full bg-black/30 backdrop-blur-md border border-white/18">
        <span className="live-dot w-[0.75rem] h-[0.75rem] rounded-full bg-[#7ee8d0]" />
        <span className="text-[1.25rem] font-semibold tracking-tight text-white">Live</span>
      </div>

      {/* Top-right REC clock */}
      <div className="absolute top-[1.7rem] right-[1.8rem] z-10 px-[1rem] py-[0.45rem] rounded-full bg-black/28 backdrop-blur-md border border-white/15 text-[1.2rem] font-semibold text-white/90 tabular-nums tracking-wide">
        REC · {clockText}
      </div>

      {/* Bottom-left title + subtitle */}
      <div className="absolute bottom-[1.7rem] left-[2rem] right-[2rem] z-10 flex items-end justify-between gap-4">
        <div key={`cam-title-${wipeKey}`} className="title-roll">
          <div className="text-[2rem] font-semibold leading-tight text-white">
            {room.cameraTitle}
          </div>
          <div className="text-[1.35rem] font-medium text-white/65 mt-[0.15rem]">
            Live camera
          </div>
        </div>
        <span className="px-[1rem] py-[0.4rem] rounded-full bg-white/12 border border-white/15 text-[1.15rem] font-medium text-white/85 opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
          {expanded ? 'Dock view' : 'Expand'}
        </span>
      </div>
    </button>
  );
};
