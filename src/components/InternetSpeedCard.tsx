import React, { useEffect, useRef, useState } from 'react';
import {
  INITIAL_NETWORK_SPEED,
  NetworkSpeedSnapshot,
  computeSpeedSample,
  formatSpeedValue,
} from '../utils/havenLogic';
import { WifiSpeedIcon } from './Icons';

interface NetworkInfoLike {
  downlink?: number;
  rtt?: number;
}

interface InternetSpeedCardProps {
  introAnim: boolean;
  onSpeedTested?: (speed: NetworkSpeedSnapshot) => void;
}

export const InternetSpeedCard: React.FC<InternetSpeedCardProps> = ({
  introAnim,
  onSpeedTested,
}) => {
  const [speed, setSpeed] = useState<NetworkSpeedSnapshot>(INITIAL_NETWORK_SPEED);
  const [testing, setTesting] = useState(false);
  const [rollKey, setRollKey] = useState(0);
  const stepRef = useRef(1);
  const testTimerRef = useRef<number | null>(null);

  const readNavigatorHints = (): { downlink: number | null; rtt: number | null } => {
    const nav = navigator as Navigator & { connection?: NetworkInfoLike };
    const downlink =
      typeof nav.connection?.downlink === 'number' ? nav.connection.downlink : null;
    const rtt = typeof nav.connection?.rtt === 'number' && nav.connection.rtt > 0
      ? nav.connection.rtt
      : null;
    return { downlink, rtt };
  };

  // Gentle live telemetry refresh every 8 seconds
  useEffect(() => {
    const { downlink, rtt } = readNavigatorHints();
    if (rtt !== null || downlink !== null) {
      setSpeed(computeSpeedSample(rtt, downlink, 0));
    }

    const interval = window.setInterval(() => {
      if (testing) return;
      stepRef.current += 1;
      const hints = readNavigatorHints();
      setSpeed((prev) => {
        const next = computeSpeedSample(hints.rtt ?? prev.pingMs, hints.downlink, stepRef.current);
        return next;
      });
    }, 8000);

    return () => window.clearInterval(interval);
  }, [testing]);

  useEffect(() => {
    return () => {
      if (testTimerRef.current !== null) window.clearTimeout(testTimerRef.current);
    };
  }, []);

  const handleRunTest = async () => {
    if (testing) return;
    setTesting(true);
    stepRef.current += 1;
    const hints = readNavigatorHints();

    let measuredRtt: number | null = hints.rtt;
    try {
      const t0 = performance.now();
      await fetch(window.location.origin + '/?ping=' + Date.now(), {
        method: 'HEAD',
        cache: 'no-store',
      });
      measuredRtt = Math.max(4, Math.round(performance.now() - t0));
    } catch {
      // Fallback to connection hint / deterministic baseline
    }

    testTimerRef.current = window.setTimeout(() => {
      const next = computeSpeedSample(measuredRtt, hints.downlink, stepRef.current);
      setSpeed(next);
      setTesting(false);
      setRollKey((k) => k + 1);
      onSpeedTested?.(next);
    }, 850);
  };

  const formatted = formatSpeedValue(speed.downloadMbps);

  return (
    <button
      type="button"
      onClick={handleRunTest}
      aria-label={`Internet speed: ${formatted.value} ${formatted.unit} download, ${speed.uploadMbps} Mbps upload, ${speed.pingMs} ms latency. Click to run speed test.`}
      className={`haven-netspeed glass-pill ${
        introAnim ? 'intro-anim' : ''
      } px-[1.2rem] flex items-center justify-between gap-[0.9rem] text-left cursor-pointer hover:bg-white/16 transition-colors duration-200`}
    >
      <div className="flex items-center gap-[1rem] min-w-0">
        <span
          className={`w-[3.8rem] h-[3.8rem] rounded-full flex items-center justify-center text-[#163832] shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] ${
            testing ? 'animate-pulse' : ''
          }`}
          style={{ background: 'var(--grad)' }}
        >
          <WifiSpeedIcon className="w-[1.9rem] h-[1.9rem]" />
        </span>

        <div key={rollKey} className="title-roll min-w-0">
          <div className="flex items-center gap-[0.45rem] whitespace-nowrap">
            <span className="text-[1.4rem] font-semibold text-white">
              Internet
            </span>
            <span className="text-white/40" aria-hidden="true">·</span>
            <span className="text-[1.2rem] font-medium text-white/75 truncate">
              {testing ? 'Testing' : speed.connectionLabel}
            </span>
          </div>
          <div className="text-[1.15rem] font-medium text-white/68 tabular-nums mt-[0.1rem] whitespace-nowrap">
            ↑ {speed.uploadMbps} Mbps · {speed.pingMs} ms
          </div>
        </div>
      </div>

      <div className="flex items-baseline gap-[0.3rem] shrink-0 pl-[0.2rem]">
        <span className="text-[2.1rem] font-semibold text-white tabular-nums leading-none">
          {formatted.value}
        </span>
        <span className="text-[1.05rem] font-semibold text-white/72">
          {formatted.unit}
        </span>
      </div>
    </button>
  );
};
