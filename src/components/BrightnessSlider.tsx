import React, { useEffect, useRef, useState } from 'react';
import { clamp } from '../utils/havenLogic';
import { SunIcon } from './Icons';

interface BrightnessSliderProps {
  brightness: number;
  lightsOn: boolean;
  onChangeBrightness: (val: number) => void;
  onCommitBrightness?: (val: number) => void;
  onDraggingChange?: (dragging: boolean) => void;
}

export const BrightnessSlider: React.FC<BrightnessSliderProps> = ({
  brightness,
  lightsOn,
  onChangeBrightness,
  onCommitBrightness,
  onDraggingChange,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const [sunAngle, setSunAngle] = useState(0);
  const lastValRef = useRef(brightness);

  const computeFromPointer = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return brightness;
    const rect = el.getBoundingClientRect();
    const ratio = clamp((clientX - rect.left) / (rect.width || 1), 0, 1);
    const val = clamp(Math.round(1 + ratio * 99), 1, 100);
    lastValRef.current = val;
    setSunAngle((val / 100) * 180);
    onChangeBrightness(val);
    return val;
  };

  useEffect(() => {
    if (!isDragging) {
      lastValRef.current = brightness;
    }
  }, [brightness, isDragging]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!lightsOn) return;
    e.preventDefault();
    draggingRef.current = true;
    setIsDragging(true);
    onDraggingChange?.(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    computeFromPointer(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || !lightsOn) return;
    computeFromPointer(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    onDraggingChange?.(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    onCommitBrightness?.(lastValRef.current);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!lightsOn) return;
    let next = brightness;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      next = clamp(brightness + 5, 1, 100);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      next = clamp(brightness - 5, 1, 100);
    } else {
      return;
    }
    e.preventDefault();
    onChangeBrightness(next);
    onCommitBrightness?.(next);
  };

  const visualWidthPct = Math.max(18, brightness);

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={lightsOn ? 0 : -1}
      aria-label="Room light brightness"
      aria-valuemin={1}
      aria-valuemax={100}
      aria-valuenow={brightness}
      aria-disabled={!lightsOn}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      className={`card-brightness card-slot inner-card relative overflow-hidden touch-none select-none flex items-center justify-between transition-all duration-300 ${
        lightsOn
          ? 'cursor-ew-resize'
          : 'grayscale opacity-45 cursor-not-allowed'
      }`}
    >
      {/* Mint gradient fill */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 rounded-full pointer-events-none"
        style={{
          width: `${visualWidthPct}%`,
          background: 'var(--grad)',
          transition: isDragging ? 'none' : 'width 0.7s var(--out)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.65)',
        }}
      />

      {/* Sun icon on left */}
      <div className="relative z-10 pl-[2.1rem] flex items-center text-[#163832] pointer-events-none">
        <span
          className="inline-flex transition-transform duration-150"
          style={{
            transform: isDragging ? `rotate(${sunAngle}deg) scale(1.08)` : 'rotate(0deg)',
          }}
        >
          <SunIcon className="w-[2.1rem] h-[2.1rem]" />
        </span>
      </div>

      {/* Percentage label on right */}
      <span
        className={`relative z-10 pr-[2.2rem] text-[1.6rem] font-semibold tabular-nums pointer-events-none transition-colors duration-200 ${
          brightness >= 84 ? 'text-[#153832]' : 'text-white'
        }`}
      >
        {brightness}%
      </span>
    </div>
  );
};
