import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ROOM_CONFIGS, ROOM_ORDER, RoomId } from '../utils/havenLogic';
import {
  BedIcon,
  HeartIcon,
  PlusIcon,
  SofaIcon,
  TubIcon,
  UtensilsIcon,
} from './Icons';

interface TabBarProps {
  activeRoom: RoomId;
  onSelectRoom: (room: RoomId) => void;
  onQuickAdd: () => void;
  introAnim: boolean;
}

const ROOM_ICONS: Record<RoomId, React.FC<{ className?: string }>> = {
  favorites: HeartIcon,
  living: SofaIcon,
  kitchen: UtensilsIcon,
  bathroom: TubIcon,
  bedroom: BedIcon,
};

export const TabBar: React.FC<TabBarProps> = ({
  activeRoom,
  onSelectRoom,
  onQuickAdd,
  introAnim,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const updateIndicator = () => {
    const activeEl = tabRefs.current[activeRoom];
    if (activeEl) {
      setIndicator({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
        ready: true,
      });
    }
  };

  useLayoutEffect(() => {
    updateIndicator();
  }, [activeRoom]);

  useEffect(() => {
    const onResize = () => updateIndicator();
    window.addEventListener('resize', onResize);
    const ro = new ResizeObserver(() => updateIndicator());
    if (containerRef.current) ro.observe(containerRef.current);
    return () => {
      window.removeEventListener('resize', onResize);
      ro.disconnect();
    };
  }, [activeRoom]);

  return (
    <nav
      aria-label="Rooms"
      ref={containerRef}
      className={`haven-tabbar glass-pill no-scrollbar ${introAnim ? 'intro-anim' : ''}`}
    >
      <div className="relative flex items-center gap-[0.4rem]" role="tablist" aria-label="Room tabs">
        {indicator.ready && (
          <span
            aria-hidden="true"
            className="absolute top-0 bottom-0 rounded-full bg-white shadow-[0_0.4rem_1.4rem_rgba(15,18,14,0.22)] pointer-events-none"
            style={{
              left: `${indicator.left}px`,
              width: `${indicator.width}px`,
              transition: 'left 0.7s var(--spring), width 0.7s var(--spring)',
            }}
          />
        )}

        {ROOM_ORDER.map((roomId) => {
          const cfg = ROOM_CONFIGS[roomId];
          const Icon = ROOM_ICONS[roomId];
          const isActive = activeRoom === roomId;
          return (
            <button
              key={roomId}
              ref={(el) => {
                tabRefs.current[roomId] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectRoom(roomId)}
              className={`relative z-10 h-[4.8rem] px-[1.65rem] rounded-full flex items-center gap-[0.8rem] text-[1.45rem] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-300 ${
                isActive ? 'text-[#1b1d19]' : 'text-white/90 hover:text-white'
              }`}
            >
              <Icon className="w-[1.8rem] h-[1.8rem] shrink-0" />
              <span>{cfg.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          aria-label="Pin room shortcut"
          onClick={onQuickAdd}
          className="relative z-10 w-[4.8rem] h-[4.8rem] rounded-full flex items-center justify-center text-white/90 hover:text-white hover:bg-white/10 shrink-0 cursor-pointer transition-transform duration-300 hover:rotate-90"
        >
          <PlusIcon className="w-[1.8rem] h-[1.8rem]" />
        </button>
      </div>
    </nav>
  );
};
