import React from 'react';
import { RailId } from '../utils/havenLogic';
import {
  ClimateIcon,
  HomeIcon,
  SecurityIcon,
  SettingsIcon,
  SunIcon,
} from './Icons';

interface IconRailProps {
  activeRail: RailId;
  onSelectRail: (id: RailId) => void;
  introAnim: boolean;
}

const RAIL_ITEMS: { id: RailId; label: string; Icon: React.FC<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', Icon: HomeIcon },
  { id: 'lighting', label: 'Lighting', Icon: SunIcon },
  { id: 'climate', label: 'Climate', Icon: ClimateIcon },
  { id: 'security', label: 'Security', Icon: SecurityIcon },
  { id: 'settings', label: 'Settings', Icon: SettingsIcon },
];

export const IconRail: React.FC<IconRailProps> = ({
  activeRail,
  onSelectRail,
  introAnim,
}) => {
  return (
    <aside
      aria-label="Quick categories"
      className={`haven-rail glass-pill ${introAnim ? 'intro-anim' : ''}`}
    >
      {RAIL_ITEMS.map(({ id, label, Icon }) => {
        const isActive = activeRail === id;
        return (
          <div key={id} className="rail-item relative flex items-center">
            <button
              type="button"
              aria-label={label}
              aria-pressed={isActive}
              onClick={() => onSelectRail(id)}
              className={`rail-btn w-[4.8rem] h-[4.8rem] rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 ease-[var(--out)] hover:scale-[1.08] ${
                isActive
                  ? 'bg-white text-[#1b1d19] shadow-[0_0.6rem_1.8rem_rgba(12,14,10,0.28)]'
                  : 'text-white/85 hover:text-white hover:bg-white/12'
              }`}
            >
              <Icon className="w-[2rem] h-[2rem]" />
            </button>
            <span
              role="tooltip"
              className="rail-tooltip glass-pill absolute left-[calc(100%+1.4rem)] px-[1.2rem] py-[0.55rem] rounded-full text-[1.25rem] font-semibold text-white whitespace-nowrap z-50"
            >
              {label}
            </span>
          </div>
        );
      })}
    </aside>
  );
};
