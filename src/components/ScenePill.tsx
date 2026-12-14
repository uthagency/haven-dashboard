import React, { useRef, useState } from 'react';
import { RoomConfig } from '../utils/havenLogic';
import { PlayIcon, SunIcon } from './Icons';

interface ScenePillProps {
  room: RoomConfig;
  titleRollKey: number;
  onActivateScene: () => void;
}

export const ScenePill: React.FC<ScenePillProps> = ({
  room,
  titleRollKey,
  onActivateScene,
}) => {
  const pillRef = useRef<HTMLButtonElement>(null);
  const [spinning, setSpinning] = useState(false);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  const handleTrigger = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = pillRef.current?.getBoundingClientRect();
    const x = rect ? e.clientX - rect.left : 130;
    const y = rect ? e.clientY - rect.top : 35;
    const id = Date.now() + Math.random();
    setRipples((prev) => [...prev, { id, x, y }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 900);

    setSpinning(false);
    requestAnimationFrame(() => {
      setSpinning(true);
    });
    window.setTimeout(() => setSpinning(false), 2400);

    onActivateScene();
  };

  return (
    <button
      ref={pillRef}
      type="button"
      onClick={handleTrigger}
      aria-label={`Play ${room.sceneName} scene`}
      className="card-scene card-slot inner-card relative overflow-hidden px-[1rem] flex items-center justify-between cursor-pointer group hover:bg-white/11 transition-colors duration-200 text-left"
    >
      {/* Lime click ripples */}
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="scene-ripple absolute w-[9rem] h-[9rem] rounded-full pointer-events-none"
          style={{
            left: `${r.x}px`,
            top: `${r.y}px`,
            background: 'radial-gradient(circle, rgba(227,251,176,0.75) 0%, rgba(142,240,214,0.2) 60%, transparent 75%)',
          }}
        />
      ))}

      <div className="relative z-10 flex items-center gap-[1.2rem] min-w-0">
        <div
          className="w-[5rem] h-[5rem] rounded-full flex items-center justify-center text-[#193530] shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]"
          style={{ background: 'var(--grad)' }}
        >
          <span className={`inline-flex ${spinning ? 'sun-spinning' : ''}`}>
            <SunIcon className="w-[2.2rem] h-[2.2rem]" />
          </span>
        </div>

        <div key={`scene-title-${titleRollKey}`} className="title-roll min-w-0">
          <div className="text-[1.65rem] font-semibold leading-tight text-white truncate">
            {room.sceneName}
          </div>
          <div className="text-[1.25rem] font-medium text-white/62 leading-tight mt-[0.15rem]">
            Scene
          </div>
        </div>
      </div>

      <span
        aria-hidden="true"
        className="relative z-10 w-[4rem] h-[4rem] rounded-full bg-white/14 border border-white/18 flex items-center justify-center text-white group-hover:bg-white group-hover:text-[#1b1d19] transition-colors duration-200 shrink-0"
      >
        <PlayIcon className="w-[1.45rem] h-[1.45rem] ml-[0.15rem]" />
      </span>
    </button>
  );
};
