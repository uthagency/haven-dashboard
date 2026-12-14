import React from 'react';
import { RoomConfig } from '../utils/havenLogic';
import { BulbIcon } from './Icons';

interface LightsCardProps {
  room: RoomConfig;
  lightsOn: boolean;
  brightness: number;
  titleRollKey: number;
  onToggle: () => void;
}

export const LightsCard: React.FC<LightsCardProps> = ({
  room,
  lightsOn,
  brightness,
  titleRollKey,
  onToggle,
}) => {
  const glowStrength = lightsOn ? 0.25 + (brightness / 100) * 0.75 : 0;

  return (
    <section
      aria-label={room.lightsTitle}
      className={`card-lights card-slot relative overflow-hidden p-[2rem] flex flex-col justify-between transition-all duration-500 ease-[var(--out)] ${
        lightsOn
          ? 'border border-white/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_1.6rem_3.6rem_-1.2rem_rgba(60,196,180,0.45)]'
          : 'inner-card'
      }`}
      style={
        lightsOn
          ? {
              background: 'var(--grad)',
              color: '#153832',
            }
          : {
              color: '#ffffff',
            }
      }
    >
      {/* Dynamic warm radial glow behind bulb when On */}
      {lightsOn && (
        <div
          aria-hidden="true"
          className="absolute -top-[3rem] -left-[3rem] w-[18rem] h-[18rem] rounded-full pointer-events-none transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(circle, rgba(255,244,185,0.85) 0%, rgba(227,251,176,0.25) 50%, transparent 72%)',
            opacity: glowStrength,
          }}
        />
      )}

      {/* Top row: bulb icon + On/Off */}
      <div className="relative z-10 flex items-start justify-between gap-2">
        <div
          className="w-[4.6rem] h-[4.6rem] rounded-full flex items-center justify-center transition-all duration-300"
          style={
            lightsOn
              ? {
                  background: 'rgba(255, 255, 255, 0.52)',
                  color: '#173832',
                  boxShadow: `0 0 ${1.2 + glowStrength * 2.4}rem rgba(255, 240, 175, ${
                    0.35 + glowStrength * 0.55
                  })`,
                }
              : {
                  background: 'rgba(255, 255, 255, 0.12)',
                  border: '1px solid rgba(255, 255, 255, 0.14)',
                  color: 'rgba(255, 255, 255, 0.72)',
                }
          }
        >
          <BulbIcon className="w-[2.2rem] h-[2.2rem]" />
        </div>

        <span
          className={`text-[1.35rem] font-semibold pt-[0.2rem] ${
            lightsOn ? 'text-[#153832]/85' : 'text-white/65'
          }`}
        >
          {lightsOn ? 'On' : 'Off'}
        </span>
      </div>

      {/* Bottom row: title + subline + toggle */}
      <div className="relative z-10 flex items-end justify-between gap-[1rem]">
        <div key={`lights-title-${titleRollKey}`} className="title-roll min-w-0">
          <h3 className="mobile-card-title text-[1.85rem] font-semibold leading-tight">
            {room.lightsTitle}
          </h3>
          <p
            className={`text-[1.25rem] font-semibold mt-[0.3rem] tabular-nums truncate ${
              lightsOn ? 'text-[#153832]/72' : 'text-white/60'
            }`}
          >
            {lightsOn ? `On · ${brightness}%` : 'Off'}
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={lightsOn}
          aria-label={`Toggle ${room.lightsTitle}`}
          onClick={onToggle}
          className={`relative w-[4.8rem] h-[2.8rem] rounded-full p-[0.3rem] cursor-pointer transition-colors duration-300 shrink-0 ${
            lightsOn ? 'bg-[#173832]/25' : 'bg-white/20'
          }`}
        >
          <span
            className={`block w-[2.2rem] h-[2.2rem] rounded-full shadow-sm transition-transform duration-300 ease-[var(--spring)] ${
              lightsOn ? 'translate-x-[2rem] bg-[#153832]' : 'translate-x-0 bg-white'
            }`}
          />
        </button>
      </div>
    </section>
  );
};
