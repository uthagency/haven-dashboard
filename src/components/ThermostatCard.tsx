import React, { useEffect, useRef, useState } from 'react';
import {
  RoomConfig,
  describeSvgArc,
  dialValueToAngle,
  formatTempValue,
  getThermostatStatus,
  pointerOffsetToDialValue,
  polarToCartesian,
} from '../utils/havenLogic';
import { PowerIcon, SettingsIcon } from './Icons';

interface ThermostatCardProps {
  room: RoomConfig;
  value: number;
  isOn: boolean;
  unit: 'C' | 'F';
  titleRollKey: number;
  introAnimateFromMin?: boolean;
  onChangeValue: (val: number) => void;
  onCommitValue: (val: number) => void;
  onTogglePower: () => void;
  onSettingsClick: () => void;
}

const CX = 130;
const CY = 130;
const RADIUS = 104;
const START_ANGLE = -135;
const END_ANGLE = 135;
const TICK_COUNT = 31;

export const ThermostatCard: React.FC<ThermostatCardProps> = ({
  room,
  value,
  isOn,
  unit,
  titleRollKey,
  introAnimateFromMin = false,
  onChangeValue,
  onCommitValue,
  onTogglePower,
  onSettingsClick,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const draggingRef = useRef(false);
  const lastDragValRef = useRef(value);
  const [displayValue, setDisplayValue] = useState<number>(
    introAnimateFromMin ? room.dialMin : value
  );
  const animRef = useRef<number | null>(null);
  const currentAnimatedRef = useRef<number>(displayValue);

  // Smooth 700ms ease-out animation whenever target `value` changes externally
  useEffect(() => {
    if (draggingRef.current) {
      currentAnimatedRef.current = value;
      setDisplayValue(value);
      return;
    }

    const from = currentAnimatedRef.current;
    const to = value;
    if (Math.abs(to - from) < 0.01) {
      currentAnimatedRef.current = to;
      setDisplayValue(to);
      return;
    }

    if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    const start = performance.now();
    const duration = 700;

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      const next = from + (to - from) * eased;
      currentAnimatedRef.current = next;
      setDisplayValue(next);
      if (t < 1) {
        animRef.current = requestAnimationFrame(step);
      } else {
        currentAnimatedRef.current = to;
        setDisplayValue(to);
        animRef.current = null;
      }
    };

    animRef.current = requestAnimationFrame(step);
    return () => {
      if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    };
  }, [value, room.id]);

  const updateFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const nextVal = pointerOffsetToDialValue(
      clientX - cx,
      clientY - cy,
      room.dialMin,
      room.dialMax
    );
    lastDragValRef.current = nextVal;
    currentAnimatedRef.current = nextVal;
    setDisplayValue(nextVal);
    onChangeValue(nextVal);
    return nextVal;
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.preventDefault();
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current) return;
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
    onCommitValue(lastDragValRef.current);
  };

  const handleKeyDown = (e: React.KeyboardEvent<SVGSVGElement>) => {
    const step = room.dialMax - room.dialMin > 50 ? 5 : 1;
    let next = value;
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      next = Math.min(room.dialMax, value + step);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      next = Math.max(room.dialMin, value - step);
    } else {
      return;
    }
    e.preventDefault();
    onChangeValue(next);
    onCommitValue(next);
  };

  const angle = dialValueToAngle(displayValue, room.dialMin, room.dialMax);
  const trackPath = describeSvgArc(CX, CY, RADIUS, START_ANGLE, END_ANGLE);
  const valuePath = describeSvgArc(CX, CY, RADIUS, START_ANGLE, angle);
  const knobPos = polarToCartesian(CX, CY, RADIUS, angle);
  const status = getThermostatStatus(isOn, Math.round(value), room);
  const progressRatio = (displayValue - room.dialMin) / (room.dialMax - room.dialMin || 1);

  const statusDotColor =
    status.tone === 'heating'
      ? '#ff9d4d'
      : status.tone === 'cooling'
      ? '#7ee8d0'
      : 'rgba(255,255,255,0.45)';

  return (
    <section
      aria-label={room.dialTitle}
      className="card-dial card-slot inner-card p-[2.2rem] flex flex-col justify-between"
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-4">
        <div key={`dial-head-${titleRollKey}`} className="title-roll">
          <h2 className="text-[2.6rem] font-semibold leading-tight text-white tabular-nums">
            {room.dialTitle} · {formatTempValue(value, unit)}
          </h2>
          <div className="mt-[0.7rem] inline-flex items-center gap-[0.7rem] px-[1.1rem] py-[0.35rem] rounded-full bg-white/10 border border-white/14">
            <span
              className="w-[0.75rem] h-[0.75rem] rounded-full"
              style={{
                background: statusDotColor,
                boxShadow:
                  status.tone === 'off' ? 'none' : `0 0 10px ${statusDotColor}`,
              }}
            />
            <span className="text-[1.25rem] font-medium text-white/90">{status.label}</span>
          </div>
        </div>

        <button
          type="button"
          aria-label={`${room.dialTitle} settings`}
          onClick={onSettingsClick}
          className="w-[4.2rem] h-[4.2rem] rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white/85 hover:text-white hover:bg-white/16 cursor-pointer transition-all duration-500 hover:rotate-[120deg] shrink-0"
        >
          <SettingsIcon className="w-[1.8rem] h-[1.8rem]" />
        </button>
      </div>

      {/* Ring + Center Power Button */}
      <div className="relative flex flex-col items-center justify-center my-auto pt-[0.4rem]">
        <div className="relative w-[26rem] h-[26rem] flex items-center justify-center">
          <svg
            ref={svgRef}
            viewBox="0 0 260 260"
            role="slider"
            tabIndex={0}
            aria-label={`${room.dialTitle} target`}
            aria-valuemin={room.dialMin}
            aria-valuemax={room.dialMax}
            aria-valuenow={Math.round(value)}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={handleKeyDown}
            className="w-full h-full touch-none cursor-grab active:cursor-grabbing overflow-visible"
          >
            <defs>
              <linearGradient id="havenDialGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3cc4b4" />
                <stop offset="55%" stopColor="#8ef0d6" />
                <stop offset="100%" stopColor="#e3fbb0" />
              </linearGradient>
              <filter id="havenDialGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="6" result="blur" />
              </filter>
            </defs>

            {/* 31 inner tick marks */}
            {Array.from({ length: TICK_COUNT }).map((_, i) => {
              const frac = i / (TICK_COUNT - 1);
              const tickAngle = START_ANGLE + frac * 270;
              const isMajor = i % 5 === 0;
              const innerR = isMajor ? 74 : 78;
              const outerR = 85;
              const p1 = polarToCartesian(CX, CY, innerR, tickAngle);
              const p2 = polarToCartesian(CX, CY, outerR, tickAngle);
              const lit = isOn && frac <= progressRatio + 0.005;
              return (
                <line
                  key={i}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={lit ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.22)'}
                  strokeWidth={isMajor ? 2.2 : 1.4}
                  strokeLinecap="round"
                />
              );
            })}

            {/* Track arc */}
            <path
              d={trackPath}
              fill="none"
              stroke="rgba(40,42,38,0.45)"
              strokeWidth="22"
              strokeLinecap="round"
            />

            {/* Blurred glow arc */}
            {isOn && (
              <path
                d={valuePath}
                fill="none"
                stroke="url(#havenDialGrad)"
                strokeWidth="22"
                strokeLinecap="round"
                opacity="0.55"
                filter="url(#havenDialGlow)"
              />
            )}

            {/* Value arc */}
            <path
              d={valuePath}
              fill="none"
              stroke={isOn ? 'url(#havenDialGrad)' : 'rgba(255,255,255,0.22)'}
              strokeWidth="22"
              strokeLinecap="round"
            />

            {/* Knob at arc end */}
            <circle
              cx={knobPos.x}
              cy={knobPos.y}
              r="9.5"
              fill={isOn ? '#ffffff' : 'rgba(255,255,255,0.5)'}
              stroke="rgba(22,26,22,0.28)"
              strokeWidth="2"
            />
          </svg>

          {/* Center 6.4rem Power Button */}
          <button
            type="button"
            aria-label={isOn ? `Turn off ${room.dialTitle}` : `Turn on ${room.dialTitle}`}
            aria-pressed={isOn}
            onClick={(e) => {
              e.stopPropagation();
              onTogglePower();
            }}
            className="absolute w-[6.4rem] h-[6.4rem] rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-105"
            style={{
              background: isOn ? 'rgba(28, 32, 28, 0.85)' : 'rgba(28, 32, 28, 0.58)',
              border: isOn
                ? '1px solid rgba(142, 240, 214, 0.5)'
                : '1px solid rgba(255, 255, 255, 0.16)',
              boxShadow: isOn
                ? '0 0 2.4rem rgba(126, 232, 208, 0.45), inset 0 1px 0 rgba(255,255,255,0.2)'
                : 'inset 0 1px 0 rgba(255,255,255,0.1)',
              color: isOn ? '#8ef0d6' : 'rgba(255,255,255,0.55)',
            }}
          >
            <PowerIcon className="w-[2.4rem] h-[2.4rem]" />
          </button>
        </div>

        {/* Target temperature readout below */}
        <div className="text-center -mt-[3.4rem] pointer-events-none">
          <div className="text-[4.6rem] font-semibold leading-none text-white tabular-nums">
            {formatTempValue(Math.round(displayValue), unit)}
          </div>
          <div className="text-[1.35rem] font-medium text-white/62 mt-[0.65rem]">
            {room.dialTargetLabel}
          </div>
        </div>
      </div>
    </section>
  );
};
