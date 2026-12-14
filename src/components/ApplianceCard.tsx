import React from 'react';
import { RoomConfig } from '../utils/havenLogic';
import {
  DishwasherIcon,
  HomeIcon,
  PurifierIcon,
  RobotIcon,
  TowelIcon,
} from './Icons';

interface ApplianceCardProps {
  room: RoomConfig;
  isOn: boolean;
  progress: number;
  titleRollKey: number;
  onToggle: () => void;
}

export const ApplianceCard: React.FC<ApplianceCardProps> = ({
  room,
  isOn,
  progress,
  titleRollKey,
  onToggle,
}) => {
  const DeviceIcon =
    room.applianceKind === 'dishwasher'
      ? DishwasherIcon
      : room.applianceKind === 'towel'
      ? TowelIcon
      : room.applianceKind === 'purifier'
      ? PurifierIcon
      : RobotIcon;

  const statusText = isOn ? `${progress}%` : room.applianceIdleLabel;
  const subText = isOn
    ? `${room.applianceActiveVerb} · ${progress}% done`
    : room.applianceIdleLabel;

  return (
    <section
      aria-label={room.applianceTitle}
      className="card-vacuum card-slot inner-card relative overflow-hidden p-[2rem] flex flex-col justify-between"
    >
      {/* Top row: two round icons + top-right status */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-[0.7rem]">
          <div
            className="appliance-badge w-[4.4rem] h-[4.4rem] rounded-full flex items-center justify-center border border-white/16 transition-colors duration-300"
            style={{
              background: isOn ? 'var(--grad)' : 'rgba(255,255,255,0.12)',
              color: isOn ? '#193530' : '#ffffff',
            }}
          >
            <span className={`inline-flex ${isOn ? 'icon-spin-slow' : ''}`}>
              <DeviceIcon className="w-[2rem] h-[2rem]" />
            </span>
          </div>

          <div className="appliance-badge w-[4.4rem] h-[4.4rem] rounded-full bg-white/12 border border-white/14 flex items-center justify-center text-white/80">
            <HomeIcon className="w-[1.8rem] h-[1.8rem]" />
          </div>
        </div>

        <span className="text-[1.3rem] font-semibold text-white/75 tabular-nums pt-[0.2rem]">
          {statusText}
        </span>
      </div>

      {/* Bottom row: title + subline + toggle */}
      <div className="flex items-end justify-between gap-[1rem]">
        <div key={`app-title-${titleRollKey}`} className="title-roll min-w-0">
          <h3 className="mobile-card-title text-[1.8rem] font-semibold leading-tight text-white">
            {room.applianceTitle}
          </h3>
          <p className="text-[1.25rem] font-medium text-white/62 mt-[0.3rem] tabular-nums truncate">
            {subText}
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={isOn}
          aria-label={`Toggle ${room.applianceTitle}`}
          onClick={onToggle}
          className={`relative w-[4.8rem] h-[2.8rem] rounded-full p-[0.3rem] cursor-pointer transition-colors duration-300 shrink-0 ${
            isOn ? 'bg-[#7ee8d0]' : 'bg-white/20'
          }`}
        >
          <span
            className={`block w-[2.2rem] h-[2.2rem] rounded-full bg-white shadow-sm transition-transform duration-300 ease-[var(--spring)] ${
              isOn ? 'translate-x-[2rem]' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Mint progress bar along the bottom when active */}
      <div
        aria-hidden="true"
        className={`absolute left-0 right-0 bottom-0 h-[0.45rem] bg-white/10 transition-opacity duration-300 ${
          isOn ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className="h-full transition-[width] duration-500 ease-linear"
          style={{
            width: `${progress}%`,
            background: 'var(--grad)',
          }}
        />
      </div>
    </section>
  );
};
