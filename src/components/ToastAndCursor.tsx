import React, { useEffect, useState } from 'react';
import { CheckIcon } from './Icons';

interface ToastProps {
  message: string | null;
  toastKey: number;
}

export const Toast: React.FC<ToastProps> = ({ message, toastKey }) => {
  if (!message) return null;

  return (
    <div
      key={toastKey}
      role="status"
      aria-live="polite"
      className="fixed bottom-[2.6rem] left-1/2 -translate-x-1/2 z-50 glass-pill px-[1.8rem] py-[1rem] rounded-full flex items-center gap-[1rem] pointer-events-none"
      style={{
        animation: 'toastSlideUp 0.7s var(--out) both',
      }}
    >
      <style>{`
        @keyframes toastSlideUp {
          0% {
            opacity: 0;
            transform: translateY(2.2rem) scale(0.95);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
      <span
        className="w-[2.4rem] h-[2.4rem] rounded-full flex items-center justify-center text-[#153832] shrink-0"
        style={{ background: 'var(--grad)' }}
      >
        <CheckIcon className="w-[1.35rem] h-[1.35rem]" />
      </span>
      <span className="text-[1.35rem] font-semibold text-white whitespace-nowrap">
        {message}
      </span>
    </div>
  );
};

interface RecCursorProps {
  enabled: boolean;
}

export const RecCursor: React.FC<RecCursorProps> = ({ enabled }) => {
  const [pos, setPos] = useState({ x: -100, y: -100, visible: false });
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    const onMove = (e: PointerEvent) => {
      setPos({ x: e.clientX, y: e.clientY, visible: true });
      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(
        target?.closest('button, [role="slider"], [role="switch"], [role="tab"]')
      );
      setHovering(isInteractive);
    };

    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onLeave = () => setPos((p) => ({ ...p, visible: false }));

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled]);

  if (!enabled || !pos.visible) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 pointer-events-none z-[100] rounded-full transition-transform duration-150"
      style={{
        width: '52px',
        height: '52px',
        transform: `translate(${pos.x - 26}px, ${pos.y - 26}px) scale(${
          pressed ? 0.86 : hovering ? 1.12 : 1
        })`,
        background: pressed
          ? 'rgba(142, 240, 214, 0.55)'
          : hovering
          ? 'rgba(142, 240, 214, 0.32)'
          : 'rgba(255, 255, 255, 0.34)',
        border: hovering || pressed
          ? '1.5px solid rgba(142, 240, 214, 0.9)'
          : '1.5px solid rgba(255, 255, 255, 0.72)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.22)',
      }}
    />
  );
};
