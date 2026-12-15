import React, { useEffect, useMemo, useState } from 'react';
import {
  CountryDevelopmentRecord,
  DEVELOPMENT_METRICS,
  DevelopmentMetricKey,
  SERIES_COLORS,
  WorldBankRegion,
  computeTrendDelta,
  formatCompactMetric,
  formatMetricValue,
  rankCountriesByMetric,
} from '../utils/worldBankLogic';
import { GlobeTrendIcon, PlusIcon, SortArrowsIcon } from './Icons';

interface GdpComparatorModalProps {
  open: boolean;
  regions: WorldBankRegion[];
  selectedRegionCode: string;
  countries: CountryDevelopmentRecord[];
  activeMetric: DevelopmentMetricKey;
  pinnedIso3: string[];
  loadingRegions: boolean;
  loadingCountries: boolean;
  dataSource: 'live' | 'fallback';
  errorMessage: string | null;
  onClose: () => void;
  onSelectRegion: (code: string) => void;
  onSelectMetric: (metric: DevelopmentMetricKey) => void;
  onTogglePinCountry: (iso3: string) => void;
  onRefresh: () => void;
}

export const GdpComparatorModal: React.FC<GdpComparatorModalProps> = ({
  open,
  regions,
  selectedRegionCode,
  countries,
  activeMetric,
  pinnedIso3,
  loadingRegions,
  loadingCountries,
  dataSource,
  errorMessage,
  onClose,
  onSelectRegion,
  onSelectMetric,
  onTogglePinCountry,
  onRefresh,
}) => {
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredYear, setHoveredYear] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const activeRegion =
    regions.find((r) => r.code === selectedRegionCode) ?? regions[0];
  const metricCfg =
    DEVELOPMENT_METRICS.find((m) => m.key === activeMetric) ??
    DEVELOPMENT_METRICS[0];

  const rankedRows = useMemo(
    () => rankCountriesByMetric(countries, activeMetric, sortDir, searchQuery),
    [countries, activeMetric, sortDir, searchQuery]
  );

  // Countries currently plotted on the trend chart (up to 4 pinned, or top 4 ranked)
  const plottedCountries = useMemo(() => {
    const byIso = new Map(countries.map((c) => [c.iso3, c]));
    const pinnedValid = pinnedIso3
      .map((code) => byIso.get(code))
      .filter((c): c is CountryDevelopmentRecord => Boolean(c));
    if (pinnedValid.length > 0) return pinnedValid.slice(0, 4);
    return rankCountriesByMetric(countries, activeMetric, 'desc')
      .slice(0, 4)
      .map((r) => r.country);
  }, [countries, pinnedIso3, activeMetric]);

  // All years present across plotted countries for the selected metric
  const yearsAxis = useMemo(() => {
    const yearSet = new Set<number>();
    for (const c of plottedCountries) {
      for (const pt of c.series[activeMetric]) {
        yearSet.add(pt.year);
      }
    }
    return Array.from(yearSet).sort((a, b) => a - b);
  }, [plottedCountries, activeMetric]);

  const activeYear =
    hoveredYear !== null && yearsAxis.includes(hoveredYear)
      ? hoveredYear
      : yearsAxis[yearsAxis.length - 1] ?? null;

  // Chart domain bounds
  const chartGeom = useMemo(() => {
    const W = 540;
    const H = 220;
    const padL = 56;
    const padR = 16;
    const padT = 16;
    const padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const allVals: number[] = [];
    for (const c of plottedCountries) {
      for (const pt of c.series[activeMetric]) {
        allVals.push(pt.value);
      }
    }

    let minVal = allVals.length > 0 ? Math.min(...allVals) : 0;
    let maxVal = allVals.length > 0 ? Math.max(...allVals) : 100;
    if (activeMetric === 'gdp' || activeMetric === 'gdpPerCapita' || activeMetric === 'internetUsers') {
      minVal = Math.max(0, minVal * 0.88);
    } else {
      minVal = minVal - Math.abs(maxVal - minVal) * 0.12;
    }
    maxVal = maxVal + Math.max(1e-6, Math.abs(maxVal - minVal) * 0.08);
    if (minVal === maxVal) {
      minVal -= 1;
      maxVal += 1;
    }

    const minYear = yearsAxis[0] ?? 2019;
    const maxYear = yearsAxis[yearsAxis.length - 1] ?? 2024;
    const yearSpan = Math.max(1, maxYear - minYear);
    const valSpan = maxVal - minVal;

    const xForYear = (y: number) => padL + ((y - minYear) / yearSpan) * plotW;
    const yForVal = (v: number) => padT + plotH - ((v - minVal) / valSpan) * plotH;

    const yTicks = [0, 0.5, 1].map((t) => {
      const val = minVal + t * valSpan;
      return { val, y: yForVal(val) };
    });

    const lines = plottedCountries.map((country, idx) => {
      const color = SERIES_COLORS[idx % SERIES_COLORS.length];
      const pts = country.series[activeMetric].map((pt) => ({
        year: pt.year,
        value: pt.value,
        x: xForYear(pt.year),
        y: yForVal(pt.value),
      }));
      const d = pts
        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(' ');
      return { country, color, pts, d };
    });

    return { W, H, padL, padR, padT, padB, yTicks, lines, xForYear };
  }, [plottedCountries, activeMetric, yearsAxis]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Countries GDP trends and development comparator"
      data-testid="gdp-comparator-modal"
      className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-md flex items-center justify-center p-[1.4rem] md:p-[2.4rem]"
      onClick={onClose}
    >
      <div
        className="glass-pill relative w-full max-w-[96rem] rounded-[2.8rem] p-[1.8rem] md:p-[2.4rem] flex flex-col gap-[1.5rem] max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-[1.2rem]">
          <div className="flex items-center gap-[1.1rem] min-w-0">
            <span
              className="w-[3.8rem] h-[3.8rem] rounded-full flex items-center justify-center text-[#163832] shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]"
              style={{ background: 'var(--grad)' }}
            >
              <GlobeTrendIcon className="w-[1.9rem] h-[1.9rem]" />
            </span>
            <div className="min-w-0">
              <h2 className="text-[1.95rem] font-semibold text-white leading-tight truncate">
                Countries GDP Trends &amp; Development Comparator
              </h2>
              <div className="flex flex-wrap items-center gap-[0.6rem] text-[1.18rem] text-white/65 mt-[0.15rem]">
                <span>World Bank API v2</span>
                <span aria-hidden="true">·</span>
                <span>{activeRegion?.name ?? selectedRegionCode}</span>
                <span aria-hidden="true">·</span>
                <span className={dataSource === 'live' ? 'text-[#8ef0d6]' : 'text-[#ffd089]'}>
                  {loadingCountries || loadingRegions
                    ? 'Syncing live data…'
                    : dataSource === 'live'
                    ? 'Live World Bank data'
                    : 'Cached regional baseline'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-[0.7rem] shrink-0">
            <button
              type="button"
              data-testid="gdp-refresh-btn"
              onClick={onRefresh}
              disabled={loadingCountries}
              className="h-[3.4rem] px-[1.3rem] rounded-full bg-white/10 hover:bg-white/18 border border-white/14 text-[1.2rem] font-semibold text-white cursor-pointer transition-colors disabled:opacity-55 whitespace-nowrap"
            >
              {loadingCountries ? 'Refreshing…' : 'Refresh'}
            </button>
            <button
              type="button"
              data-testid="gdp-close-btn"
              aria-label="Close GDP comparator"
              onClick={onClose}
              className="w-[3.4rem] h-[3.4rem] rounded-full bg-white/14 hover:bg-white/24 text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <PlusIcon className="w-[1.6rem] h-[1.6rem] rotate-45" />
            </button>
          </div>
        </div>

        {/* Region + Metric Controls */}
        <div className="flex flex-wrap items-center justify-between gap-[1rem] pb-[1rem] border-b border-white/12">
          <div className="flex items-center gap-[0.8rem] flex-wrap">
            <label htmlFor="wb-region-select" className="text-[1.2rem] font-medium text-white/70">
              Region
            </label>
            <select
              id="wb-region-select"
              data-testid="gdp-region-select"
              value={selectedRegionCode}
              onChange={(e) => onSelectRegion(e.target.value)}
              className="h-[3.6rem] rounded-full bg-white/10 hover:bg-white/14 border border-white/18 px-[1.3rem] text-[1.25rem] font-semibold text-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#8ef0d6]"
            >
              {regions.map((r) => (
                <option key={r.code} value={r.code} className="bg-[#1b1f1c] text-white">
                  {r.name} ({r.code})
                </option>
              ))}
            </select>
          </div>

          <div
            role="tablist"
            aria-label="Development metric selector"
            className="flex flex-wrap items-center gap-[0.45rem] p-[0.35rem] rounded-[1.8rem] bg-white/8 border border-white/12"
          >
            {DEVELOPMENT_METRICS.map((metric) => {
              const selected = metric.key === activeMetric;
              return (
                <button
                  key={metric.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  data-testid={`gdp-metric-${metric.key}`}
                  onClick={() => onSelectMetric(metric.key)}
                  className={`h-[3.1rem] px-[1.15rem] rounded-full text-[1.2rem] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                    selected
                      ? 'bg-[#8ef0d6] text-[#153832]'
                      : 'text-white/75 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {metric.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {errorMessage && (
          <div
            role="status"
            className="rounded-[1.6rem] bg-[#ffd089]/10 border border-[#ffd089]/30 px-[1.3rem] py-[0.85rem] text-[1.2rem] text-[#ffd089]"
          >
            {errorMessage}
          </div>
        )}

        {/* Main 2-column grid: Trends Chart + Country Ranking Comparator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-[1.6rem] items-stretch">
          {/* Left: Multi-Year Trend Chart */}
          <div className="lg:col-span-7 rounded-[2.2rem] bg-white/6 border border-white/12 p-[1.5rem] flex flex-col justify-between gap-[1.1rem]">
            <div className="flex flex-wrap items-baseline justify-between gap-[0.8rem]">
              <div>
                <h3 className="text-[1.55rem] font-semibold text-white">
                  {metricCfg.label} Trend
                </h3>
                <p className="text-[1.15rem] text-white/62 mt-[0.1rem]">
                  {metricCfg.description} · Comparing {plottedCountries.length} economies
                </p>
              </div>
              {activeYear && (
                <div className="text-[1.2rem] font-semibold text-[#8ef0d6] tabular-nums">
                  Year {activeYear}
                </div>
              )}
            </div>

            {/* Interactive SVG Chart */}
            <div className="relative w-full">
              {yearsAxis.length >= 2 && chartGeom.lines.length > 0 ? (
                <svg
                  viewBox={`0 0 ${chartGeom.W} ${chartGeom.H}`}
                  className="w-full h-auto overflow-visible"
                  role="img"
                  aria-label={`${metricCfg.label} multi-year trend chart`}
                  onPointerLeave={() => setHoveredYear(null)}
                >
                  {/* Y Gridlines */}
                  {chartGeom.yTicks.map((tick, idx) => (
                    <g key={idx}>
                      <line
                        x1={chartGeom.padL}
                        x2={chartGeom.W - chartGeom.padR}
                        y1={tick.y}
                        y2={tick.y}
                        stroke="rgba(255,255,255,0.10)"
                        strokeDasharray="3 4"
                      />
                      <text
                        x={chartGeom.padL - 8}
                        y={tick.y + 4}
                        textAnchor="end"
                        fill="rgba(255,255,255,0.55)"
                        fontSize="10.5"
                        style={{ fontVariantNumeric: 'tabular-nums' }}
                      >
                        {formatCompactMetric(tick.val, activeMetric)}
                      </text>
                    </g>
                  ))}

                  {/* Active year vertical guide */}
                  {activeYear && (
                    <line
                      x1={chartGeom.xForYear(activeYear)}
                      x2={chartGeom.xForYear(activeYear)}
                      y1={chartGeom.padT}
                      y2={chartGeom.H - chartGeom.padB}
                      stroke="rgba(142,240,214,0.35)"
                      strokeWidth="1.2"
                    />
                  )}

                  {/* X Year Labels */}
                  {yearsAxis.map((yr) => (
                    <text
                      key={yr}
                      x={chartGeom.xForYear(yr)}
                      y={chartGeom.H - 6}
                      textAnchor="middle"
                      fill={
                        yr === activeYear
                          ? '#8ef0d6'
                          : 'rgba(255,255,255,0.55)'
                      }
                      fontSize="10.5"
                      fontWeight={yr === activeYear ? '700' : '500'}
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      {yr}
                    </text>
                  ))}

                  {/* Country Series Paths & Dots */}
                  {chartGeom.lines.map(({ country, color, pts, d }) => (
                    <g key={country.iso3}>
                      <path
                        d={d}
                        fill="none"
                        stroke={color}
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {pts.map((pt) => {
                        const isFocus = pt.year === activeYear;
                        return (
                          <circle
                            key={pt.year}
                            cx={pt.x}
                            cy={pt.y}
                            r={isFocus ? 4.4 : 2.5}
                            fill={isFocus ? color : '#1c2220'}
                            stroke={color}
                            strokeWidth="1.8"
                          />
                        );
                      })}
                    </g>
                  ))}

                  {/* Invisible hover hitbands per year */}
                  {yearsAxis.map((yr, idx) => {
                    const cx = chartGeom.xForYear(yr);
                    const step =
                      yearsAxis.length > 1
                        ? (chartGeom.W - chartGeom.padL - chartGeom.padR) /
                          (yearsAxis.length - 1)
                        : 40;
                    const x = Math.max(chartGeom.padL, cx - step / 2);
                    const w =
                      idx === 0 || idx === yearsAxis.length - 1 ? step * 0.75 : step;
                    return (
                      <rect
                        key={`hit-${yr}`}
                        x={x}
                        y={chartGeom.padT}
                        width={w}
                        height={chartGeom.H - chartGeom.padT - chartGeom.padB}
                        fill="transparent"
                        className="cursor-crosshair"
                        onPointerEnter={() => setHoveredYear(yr)}
                      />
                    );
                  })}
                </svg>
              ) : (
                <div className="h-[19rem] flex items-center justify-center text-[1.25rem] text-white/60">
                  No multi-year series available for the selected countries.
                </div>
              )}
            </div>

            {/* Interactive Year Scrub Buttons for touch & keyboard */}
            {yearsAxis.length > 0 && (
              <div className="flex items-center justify-between gap-[0.6rem] flex-wrap">
                <span className="text-[1.1rem] text-white/55">Inspect year:</span>
                <div className="flex items-center gap-[0.35rem] flex-wrap">
                  {yearsAxis.map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setHoveredYear(yr)}
                      className={`px-[0.75rem] h-[2.4rem] rounded-full text-[1.1rem] font-semibold tabular-nums cursor-pointer transition-colors ${
                        yr === activeYear
                          ? 'bg-white/22 text-white'
                          : 'bg-white/6 text-white/62 hover:text-white hover:bg-white/12'
                      }`}
                    >
                      {yr}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Interactive Legend & Inspected Year Readout */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[0.8rem] pt-[0.4rem]">
              {chartGeom.lines.map(({ country, color }) => {
                const ptForYear =
                  country.series[activeMetric].find((p) => p.year === activeYear) ??
                  country.latest[activeMetric];
                const delta = computeTrendDelta(
                  country.series[activeMetric],
                  metricCfg.deltaKind
                );
                return (
                  <button
                    key={country.iso3}
                    type="button"
                    onClick={() => onTogglePinCountry(country.iso3)}
                    className="flex items-center justify-between gap-[0.8rem] rounded-[1.3rem] bg-white/6 hover:bg-white/12 border border-white/10 px-[1.1rem] py-[0.75rem] text-left cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-[0.75rem] min-w-0">
                      <span
                        className="w-[0.9rem] h-[0.9rem] rounded-full shrink-0"
                        style={{ background: color }}
                      />
                      <div className="min-w-0">
                        <div className="text-[1.22rem] font-semibold text-white truncate">
                          {country.name}
                        </div>
                        <div className="text-[1.05rem] text-white/58">
                          {country.iso3}
                          {delta.text ? ` · ${delta.text} trend` : ''}
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <div className="text-[1.28rem] font-semibold text-white">
                        {formatMetricValue(ptForYear?.value, activeMetric)}
                      </div>
                      <div className="text-[1rem] text-white/55">
                        {ptForYear ? ptForYear.year : '—'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Development Ranking Comparator */}
          <div className="lg:col-span-5 rounded-[2.2rem] bg-white/6 border border-white/12 p-[1.5rem] flex flex-col gap-[1rem]">
            <div className="flex items-center justify-between gap-[0.8rem]">
              <div>
                <h3 className="text-[1.55rem] font-semibold text-white">
                  Development Ranking
                </h3>
                <p className="text-[1.12rem] text-white/62 mt-[0.1rem]">
                  By {metricCfg.label} · Pin up to 4
                </p>
              </div>
              <button
                type="button"
                data-testid="gdp-sort-dir-btn"
                onClick={() => setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'))}
                className="h-[3.1rem] px-[1rem] rounded-full bg-white/10 hover:bg-white/18 border border-white/14 flex items-center gap-[0.5rem] text-[1.12rem] font-semibold text-white cursor-pointer transition-colors shrink-0 whitespace-nowrap"
              >
                <SortArrowsIcon className="w-[1.3rem] h-[1.3rem] text-[#8ef0d6]" />
                <span>{sortDir === 'desc' ? 'High–Low' : 'Low–High'}</span>
              </button>
            </div>

            <input
              type="search"
              data-testid="gdp-search-input"
              aria-label="Filter countries in region"
              placeholder="Filter country or ISO3…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-[3.6rem] rounded-full bg-white/8 border border-white/16 px-[1.4rem] text-[1.22rem] text-white placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-[#8ef0d6]"
            />

            <div className="flex flex-col gap-[0.7rem] max-h-[38rem] overflow-y-auto pr-[0.2rem]">
              {rankedRows.length === 0 ? (
                <div className="rounded-[1.6rem] bg-white/4 border border-white/10 p-[1.8rem] text-center text-[1.22rem] text-white/65">
                  No matching countries found for "{searchQuery}".
                </div>
              ) : (
                rankedRows.map((row) => {
                  const isPinned = plottedCountries.some(
                    (c) => c.iso3 === row.country.iso3
                  );
                  return (
                    <div
                      key={row.country.iso3}
                      data-testid={`gdp-rank-row-${row.country.iso3}`}
                      className={`rounded-[1.5rem] border p-[1rem] flex flex-col gap-[0.65rem] transition-colors ${
                        isPinned
                          ? 'bg-white/12 border-[#8ef0d6]/40'
                          : 'bg-white/5 border-white/10 hover:bg-white/9'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-[0.8rem]">
                        <div className="flex items-center gap-[0.8rem] min-w-0">
                          <span className="text-[1.25rem] font-bold text-[#8ef0d6] tabular-nums w-[2.4rem] shrink-0">
                            {String(row.rank).padStart(2, '0')}
                          </span>
                          <div className="min-w-0">
                            <div className="text-[1.32rem] font-semibold text-white truncate">
                              {row.country.name}
                            </div>
                            <div className="text-[1.05rem] text-white/58 truncate">
                              {row.country.iso3} · {row.country.incomeLevel}
                              {row.year ? ` · ${row.year}` : ''}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-[0.75rem] shrink-0">
                          <div className="text-right tabular-nums">
                            <div className="text-[1.32rem] font-semibold text-white">
                              {formatMetricValue(row.value, activeMetric)}
                            </div>
                            {row.deltaText && (
                              <div
                                className={`text-[1.02rem] font-medium ${
                                  row.deltaPositive === false
                                    ? 'text-[#ffb4a6]'
                                    : 'text-[#e3fbb0]'
                                }`}
                              >
                                {row.deltaText}
                              </div>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => onTogglePinCountry(row.country.iso3)}
                            aria-pressed={isPinned}
                            aria-label={`${isPinned ? 'Remove' : 'Compare'} ${row.country.name}`}
                            className={`h-[2.8rem] px-[0.95rem] rounded-full text-[1.08rem] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                              isPinned
                                ? 'bg-[#8ef0d6] text-[#153832]'
                                : 'bg-white/10 hover:bg-white/20 text-white/85'
                            }`}
                          >
                            {isPinned ? 'Pinned' : 'Compare'}
                          </button>
                        </div>
                      </div>

                      {/* Relative Comparison Bar */}
                      <div className="h-[0.45rem] w-full rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${row.barPct}%`,
                            background: 'var(--grad)',
                          }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
