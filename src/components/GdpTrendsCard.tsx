import React from 'react';
import {
  CountryDevelopmentRecord,
  DEVELOPMENT_METRICS,
  DevelopmentMetricKey,
  WorldBankRegion,
  computeTrendDelta,
  formatCompactMetric,
  rankCountriesByMetric,
  shortenRegionLabel,
} from '../utils/worldBankLogic';
import { GlobeTrendIcon } from './Icons';

interface GdpTrendsCardProps {
  region: WorldBankRegion;
  countries: CountryDevelopmentRecord[];
  activeMetric: DevelopmentMetricKey;
  loading: boolean;
  introAnim: boolean;
  onCycleRegion: () => void;
  onOpenComparator: () => void;
}

export const GdpTrendsCard: React.FC<GdpTrendsCardProps> = ({
  region,
  countries,
  activeMetric,
  loading,
  introAnim,
  onCycleRegion,
  onOpenComparator,
}) => {
  const ranked = rankCountriesByMetric(countries, activeMetric, 'desc');
  const leader = ranked[0] ?? null;
  const leaderSeries = leader?.country.series[activeMetric] ?? [];
  const metricCfg =
    DEVELOPMENT_METRICS.find((m) => m.key === activeMetric) ?? DEVELOPMENT_METRICS[0];
  const delta = computeTrendDelta(leaderSeries, metricCfg.deltaKind);

  // Build mini SVG sparkline path (width 116, height 28)
  let sparkPath = '';
  let areaPath = '';
  if (leaderSeries.length >= 2) {
    const vals = leaderSeries.map((p) => p.value);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const span = max - min || 1;
    const pts = leaderSeries.map((p, i) => {
      const x = (i / (leaderSeries.length - 1)) * 116;
      const y = 24 - ((p.value - min) / span) * 20;
      return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
    });
    sparkPath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    areaPath = `${sparkPath} L 116 28 L 0 28 Z`;
  }

  return (
    <section
      aria-label="Countries GDP trends and development ranker"
      data-testid="gdp-trends-card"
      className={`haven-gdp glass-pill ${
        introAnim ? 'intro-anim' : ''
      } p-[1.2rem] flex flex-col justify-between gap-[0.55rem]`}
    >
      {/* Top row: icon button + region switch */}
      <div className="gdp-head flex items-center justify-between gap-[0.45rem]">
        <button
          type="button"
          aria-label="Open GDP trends and country comparator"
          onClick={onOpenComparator}
          className="w-[3.1rem] h-[3.1rem] rounded-full flex items-center justify-center text-[#163832] shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] cursor-pointer hover:scale-105 transition-transform"
          style={{ background: 'var(--grad)' }}
        >
          <GlobeTrendIcon className="w-[1.55rem] h-[1.55rem]" />
        </button>

        <button
          type="button"
          data-testid="gdp-cycle-region-btn"
          onClick={onCycleRegion}
          aria-label={`Current World Bank region ${region.name}. Click to switch region.`}
          className="gdp-region-btn flex items-center gap-[0.35rem] min-w-0 px-[0.75rem] h-[2.4rem] rounded-full bg-white/10 hover:bg-white/18 border border-white/14 text-[1.02rem] font-semibold text-white/85 hover:text-white cursor-pointer transition-colors"
        >
          <span className="truncate">{region.code}</span>
          <span className="text-white/40" aria-hidden="true">·</span>
          <span className="text-[#8ef0d6] tabular-nums shrink-0">
            {loading ? '…' : '#1'}
          </span>
        </button>
      </div>

      {/* Middle: #1 country in region + mini GDP sparkline */}
      <div className="gdp-body min-w-0 flex flex-col gap-[0.25rem]">
        <div className="flex items-baseline justify-between gap-[0.4rem]">
          <span className="text-[1.22rem] font-semibold text-white truncate">
            {leader ? leader.country.name : shortenRegionLabel(region.name)}
          </span>
          <span className="text-[1.2rem] font-semibold text-[#8ef0d6] tabular-nums shrink-0">
            {leader ? formatCompactMetric(leader.value, activeMetric) : '—'}
          </span>
        </div>

        <div className="gdp-meta flex items-center justify-between gap-[0.4rem] text-[0.98rem] text-white/62 tabular-nums">
          <span className="truncate">{metricCfg.shortLabel}</span>
          {delta.text && (
            <span
              className={
                delta.positive === false ? 'text-[#ffb4a6]' : 'text-[#e3fbb0]'
              }
            >
              {delta.text}
            </span>
          )}
        </div>

        {sparkPath && (
          <svg
            viewBox="0 0 116 28"
            className="gdp-spark w-full h-[2.4rem] overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="gdpMiniFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8ef0d6" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#8ef0d6" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={areaPath} fill="url(#gdpMiniFill)" />
            <path
              d={sparkPath}
              fill="none"
              stroke="#8ef0d6"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>

      {/* Bottom CTA */}
      <button
        type="button"
        data-testid="gdp-open-comparator-btn"
        onClick={onOpenComparator}
        className="gdp-cta w-full h-[2.7rem] rounded-full bg-white/14 hover:bg-white/22 border border-white/16 text-[1.1rem] font-semibold text-white cursor-pointer transition-colors whitespace-nowrap shrink-0"
      >
        Compare &amp; Rank
      </button>
    </section>
  );
};
