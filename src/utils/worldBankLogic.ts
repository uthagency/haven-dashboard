export const WORLD_BANK_REGIONS_ENDPOINT =
  'https://api.worldbank.org/v2/region?format=json';

export type DevelopmentMetricKey =
  | 'gdp'
  | 'gdpGrowth'
  | 'gdpPerCapita'
  | 'lifeExpectancy'
  | 'internetUsers';

export interface DevelopmentMetricConfig {
  key: DevelopmentMetricKey;
  indicatorId: string;
  label: string;
  shortLabel: string;
  description: string;
  unitLabel: string;
  deltaKind: 'pct' | 'pp' | 'yrs';
}

export const DEVELOPMENT_METRICS: DevelopmentMetricConfig[] = [
  {
    key: 'gdp',
    indicatorId: 'NY.GDP.MKTP.CD',
    label: 'GDP (Nominal)',
    shortLabel: 'GDP',
    description: 'Gross Domestic Product in current US dollars',
    unitLabel: 'US$',
    deltaKind: 'pct',
  },
  {
    key: 'gdpGrowth',
    indicatorId: 'NY.GDP.MKTP.KD.ZG',
    label: 'GDP Growth',
    shortLabel: 'Growth',
    description: 'Annual percentage GDP growth rate',
    unitLabel: '% / yr',
    deltaKind: 'pp',
  },
  {
    key: 'gdpPerCapita',
    indicatorId: 'NY.GDP.PCAP.CD',
    label: 'GDP per Capita',
    shortLabel: 'Per Capita',
    description: 'Economic output per resident (current US$)',
    unitLabel: 'US$',
    deltaKind: 'pct',
  },
  {
    key: 'lifeExpectancy',
    indicatorId: 'SP.DYN.LE00.IN',
    label: 'Life Expectancy',
    shortLabel: 'Life Exp.',
    description: 'Average life expectancy at birth in years',
    unitLabel: 'years',
    deltaKind: 'yrs',
  },
  {
    key: 'internetUsers',
    indicatorId: 'IT.NET.USER.ZS',
    label: 'Internet Access',
    shortLabel: 'Internet',
    description: 'Share of population using the Internet',
    unitLabel: '% pop.',
    deltaKind: 'pp',
  },
];

export const INDICATOR_TO_METRIC_KEY: Record<string, DevelopmentMetricKey> =
  Object.fromEntries(
    DEVELOPMENT_METRICS.map((m) => [m.indicatorId, m.key])
  ) as Record<string, DevelopmentMetricKey>;

export interface WorldBankRegion {
  id: string;
  code: string;
  iso2code: string;
  name: string;
}

export interface WorldBankCountryMeta {
  iso3: string;
  iso2: string;
  name: string;
  capitalCity: string;
  incomeLevel: string;
}

export interface YearlyPoint {
  year: number;
  value: number;
}

export interface CountryDevelopmentRecord {
  iso3: string;
  iso2: string;
  name: string;
  capitalCity: string;
  incomeLevel: string;
  series: Record<DevelopmentMetricKey, YearlyPoint[]>;
  latest: Record<DevelopmentMetricKey, { year: number; value: number } | null>;
}

export interface RankedCountryRow {
  rank: number;
  country: CountryDevelopmentRecord;
  value: number | null;
  year: number | null;
  deltaText: string | null;
  deltaPositive: boolean | null;
  barPct: number;
}

export const SERIES_COLORS = [
  '#8ef0d6',
  '#e3fbb0',
  '#6cb8ff',
  '#f6c478',
  '#ff9f87',
  '#c4a8ff',
];

const FEATURED_PRIORITY_BY_REGION: Record<string, string[]> = {
  ECS: ['DEU', 'GBR', 'FRA', 'SWE', 'NOR', 'DNK', 'NLD', 'CHE'],
  EAS: ['JPN', 'KOR', 'AUS', 'SGP', 'IDN', 'MYS', 'THA', 'NZL'],
  NAC: ['USA', 'CAN', 'BMU'],
  LCN: ['BRA', 'MEX', 'ARG', 'CHL', 'COL', 'PER', 'URY', 'CRI'],
  MEA: ['SAU', 'ARE', 'ISR', 'EGY', 'QAT', 'MAR', 'JOR', 'OMN'],
  SAS: ['IND', 'BGD', 'PAK', 'LKA', 'NPL', 'BTN', 'MDV'],
  SSF: ['ZAF', 'NGA', 'KEN', 'GHA', 'ETH', 'TZA', 'CIV', 'SEN'],
};

export const FALLBACK_REGIONS: WorldBankRegion[] = [
  { id: '2', code: 'ECS', iso2code: 'Z7', name: 'Europe & Central Asia' },
  { id: '1', code: 'EAS', iso2code: 'Z4', name: 'East Asia & Pacific' },
  { id: '5', code: 'NAC', iso2code: 'XU', name: 'North America' },
  { id: '3', code: 'LCN', iso2code: 'ZJ', name: 'Latin America & Caribbean' },
  { id: '4', code: 'MEA', iso2code: 'ZQ', name: 'Middle East, North Africa, Afghanistan & Pakistan' },
  { id: '6', code: 'SAS', iso2code: '8S', name: 'South Asia' },
  { id: '7', code: 'SSF', iso2code: 'ZG', name: 'Sub-Saharan Africa' },
];

export function shortenRegionLabel(name: string): string {
  if (name.includes('Middle East')) return 'MENA & Pakistan';
  if (name.includes('Latin America')) return 'Latin America';
  if (name.includes('Europe & Central Asia')) return 'Europe & Central Asia';
  if (name.includes('East Asia')) return 'East Asia & Pacific';
  if (name.includes('Sub-Saharan')) return 'Sub-Saharan Africa';
  return name;
}

export function buildRegionCountriesEndpoint(regionCode: string): string {
  return `https://api.worldbank.org/v2/country?region=${encodeURIComponent(
    regionCode
  )}&format=json&per_page=100`;
}

export function buildMultiIndicatorEndpoint(
  iso3Codes: string[],
  startYear = 2016,
  endYear = 2024
): string {
  const countriesParam = iso3Codes.map((c) => encodeURIComponent(c)).join(';');
  const indicatorsParam = DEVELOPMENT_METRICS.map((m) => m.indicatorId).join(';');
  return `https://api.worldbank.org/v2/country/${countriesParam}/indicator/${indicatorsParam}?source=2&format=json&date=${startYear}:${endYear}&per_page=1000`;
}

export function parseWorldBankRegions(payload: unknown): WorldBankRegion[] {
  if (!Array.isArray(payload) || payload.length < 2 || !Array.isArray(payload[1])) {
    return [];
  }
  const seen = new Set<string>();
  const primary: WorldBankRegion[] = [];

  for (const row of payload[1]) {
    if (!row || typeof row !== 'object') continue;
    const item = row as Record<string, unknown>;
    const id = typeof item.id === 'string' ? item.id.trim() : '';
    const code = typeof item.code === 'string' ? item.code.trim() : '';
    const iso2code = typeof item.iso2code === 'string' ? item.iso2code.trim() : '';
    const name = typeof item.name === 'string' ? item.name.trim() : '';
    if (!id || !code || !name || seen.has(code)) continue;
    seen.add(code);
    primary.push({ id, code, iso2code, name });
  }

  // Keep Europe & Central Asia first to complement HAVEN's Scandinavian context, then sort cleanly
  return primary.sort((a, b) => {
    if (a.code === 'ECS') return -1;
    if (b.code === 'ECS') return 1;
    return a.name.localeCompare(b.name);
  });
}

export function parseWorldBankCountries(payload: unknown): WorldBankCountryMeta[] {
  if (!Array.isArray(payload) || payload.length < 2 || !Array.isArray(payload[1])) {
    return [];
  }
  const list: WorldBankCountryMeta[] = [];
  for (const row of payload[1]) {
    if (!row || typeof row !== 'object') continue;
    const item = row as Record<string, unknown>;
    const iso3 = typeof item.id === 'string' ? item.id.trim() : '';
    const iso2 = typeof item.iso2Code === 'string' ? item.iso2Code.trim() : '';
    const name = typeof item.name === 'string' ? item.name.trim() : '';
    const capitalCity =
      typeof item.capitalCity === 'string' ? item.capitalCity.trim() : '';
    const incomeObj = item.incomeLevel as Record<string, unknown> | undefined;
    const incomeId = typeof incomeObj?.id === 'string' ? incomeObj.id : '';
    const incomeLevel =
      typeof incomeObj?.value === 'string' ? incomeObj.value : 'Economy';
    if (!iso3 || !name || incomeId === 'NA') continue;
    list.push({ iso3, iso2, name, capitalCity, incomeLevel });
  }
  return list;
}

export function selectFeaturedCountryCodes(
  countries: WorldBankCountryMeta[],
  regionCode: string,
  limit = 8
): string[] {
  const byIso3 = new Set(countries.map((c) => c.iso3));
  const picked: string[] = [];
  const preferred = FEATURED_PRIORITY_BY_REGION[regionCode] ?? [];

  for (const code of preferred) {
    if (byIso3.has(code) && !picked.includes(code)) {
      picked.push(code);
      if (picked.length >= limit) return picked;
    }
  }

  for (const country of countries) {
    if (!picked.includes(country.iso3)) {
      picked.push(country.iso3);
      if (picked.length >= limit) break;
    }
  }

  return picked;
}

function emptySeriesMap(): Record<DevelopmentMetricKey, YearlyPoint[]> {
  return {
    gdp: [],
    gdpGrowth: [],
    gdpPerCapita: [],
    lifeExpectancy: [],
    internetUsers: [],
  };
}

function emptyLatestMap(): Record<
  DevelopmentMetricKey,
  { year: number; value: number } | null
> {
  return {
    gdp: null,
    gdpGrowth: null,
    gdpPerCapita: null,
    lifeExpectancy: null,
    internetUsers: null,
  };
}

export function parseWorldBankMultiIndicator(
  payload: unknown,
  countries: WorldBankCountryMeta[]
): CountryDevelopmentRecord[] {
  const metaMap = new Map<string, WorldBankCountryMeta>(
    countries.map((c) => [c.iso3, c])
  );
  const recordMap = new Map<string, CountryDevelopmentRecord>();

  const ensureRecord = (
    iso3: string,
    fallbackName: string,
    fallbackIso2: string
  ): CountryDevelopmentRecord => {
    const existing = recordMap.get(iso3);
    if (existing) return existing;
    const meta = metaMap.get(iso3);
    const created: CountryDevelopmentRecord = {
      iso3,
      iso2: meta?.iso2 || fallbackIso2,
      name: meta?.name || fallbackName,
      capitalCity: meta?.capitalCity || '',
      incomeLevel: meta?.incomeLevel || 'Economy',
      series: emptySeriesMap(),
      latest: emptyLatestMap(),
    };
    recordMap.set(iso3, created);
    return created;
  };

  if (Array.isArray(payload) && payload.length >= 2 && Array.isArray(payload[1])) {
    for (const row of payload[1]) {
      if (!row || typeof row !== 'object') continue;
      const item = row as Record<string, unknown>;
      const indicatorId =
        typeof (item.indicator as Record<string, unknown> | undefined)?.id === 'string'
          ? ((item.indicator as Record<string, unknown>).id as string)
          : '';
      const metricKey = INDICATOR_TO_METRIC_KEY[indicatorId];
      if (!metricKey) continue;

      const iso3 =
        typeof item.countryiso3code === 'string' ? item.countryiso3code.trim() : '';
      const countryObj = item.country as Record<string, unknown> | undefined;
      const iso2 = typeof countryObj?.id === 'string' ? countryObj.id.trim() : '';
      const name =
        typeof countryObj?.value === 'string' ? countryObj.value.trim() : iso3;
      const yearNum = Number(item.date);
      const valNum = item.value === null || item.value === undefined ? NaN : Number(item.value);

      if (!iso3 || !Number.isFinite(yearNum) || !Number.isFinite(valNum)) continue;

      const rec = ensureRecord(iso3, name, iso2);
      const pts = rec.series[metricKey];
      if (!pts.some((p) => p.year === yearNum)) {
        pts.push({ year: yearNum, value: valNum });
      }
    }
  }

  const out: CountryDevelopmentRecord[] = [];
  for (const rec of recordMap.values()) {
    for (const metric of DEVELOPMENT_METRICS) {
      const sorted = [...rec.series[metric.key]].sort((a, b) => a.year - b.year);
      rec.series[metric.key] = sorted;
      rec.latest[metric.key] = sorted.length > 0 ? sorted[sorted.length - 1] : null;
    }
    out.push(rec);
  }

  return out;
}

export function computeTrendDelta(
  series: YearlyPoint[],
  deltaKind: 'pct' | 'pp' | 'yrs'
): { text: string | null; positive: boolean | null } {
  if (!series || series.length < 2) {
    return { text: null, positive: null };
  }
  const first = series[0].value;
  const last = series[series.length - 1].value;
  if (!Number.isFinite(first) || !Number.isFinite(last)) {
    return { text: null, positive: null };
  }

  if (deltaKind === 'pct') {
    if (first === 0) return { text: null, positive: null };
    const pct = ((last - first) / Math.abs(first)) * 100;
    const sign = pct >= 0 ? '+' : '';
    return {
      text: `${sign}${pct.toFixed(1)}%`,
      positive: pct >= 0,
    };
  }

  const diff = last - first;
  const sign = diff >= 0 ? '+' : '';
  const suffix = deltaKind === 'yrs' ? 'y' : 'pp';
  return {
    text: `${sign}${diff.toFixed(1)}${suffix}`,
    positive: diff >= 0,
  };
}

export function formatMetricValue(
  value: number | null | undefined,
  metricKey: DevelopmentMetricKey
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  switch (metricKey) {
    case 'gdp': {
      const abs = Math.abs(value);
      if (abs >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
      if (abs >= 1e9) return `$${(value / 1e9).toFixed(1)}B`;
      if (abs >= 1e6) return `$${(value / 1e6).toFixed(1)}M`;
      return `$${Math.round(value).toLocaleString('en-US')}`;
    }
    case 'gdpPerCapita':
      return `$${Math.round(value).toLocaleString('en-US')}`;
    case 'gdpGrowth': {
      const sign = value > 0 ? '+' : '';
      return `${sign}${value.toFixed(1)}%`;
    }
    case 'lifeExpectancy':
      return `${value.toFixed(1)} yrs`;
    case 'internetUsers':
      return `${value.toFixed(1)}%`;
  }
}

export function formatCompactMetric(
  value: number | null | undefined,
  metricKey: DevelopmentMetricKey
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  switch (metricKey) {
    case 'gdp': {
      const abs = Math.abs(value);
      if (abs >= 1e12) return `$${(value / 1e12).toFixed(1)}T`;
      if (abs >= 1e9) return `$${Math.round(value / 1e9)}B`;
      return `$${Math.round(value / 1e6)}M`;
    }
    case 'gdpPerCapita':
      return value >= 1000 ? `$${(value / 1000).toFixed(1)}k` : `$${Math.round(value)}`;
    case 'gdpGrowth':
      return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
    case 'lifeExpectancy':
      return `${value.toFixed(1)}y`;
    case 'internetUsers':
      return `${Math.round(value)}%`;
  }
}

export function rankCountriesByMetric(
  countries: CountryDevelopmentRecord[],
  metricKey: DevelopmentMetricKey,
  sortDir: 'desc' | 'asc' = 'desc',
  searchQuery = ''
): RankedCountryRow[] {
  const metricCfg =
    DEVELOPMENT_METRICS.find((m) => m.key === metricKey) ?? DEVELOPMENT_METRICS[0];
  const q = searchQuery.trim().toLowerCase();

  const filtered = q
    ? countries.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.iso3.toLowerCase().includes(q) ||
          c.capitalCity.toLowerCase().includes(q)
      )
    : [...countries];

  filtered.sort((a, b) => {
    const va = a.latest[metricKey]?.value;
    const vb = b.latest[metricKey]?.value;
    const aValid = typeof va === 'number' && Number.isFinite(va);
    const bValid = typeof vb === 'number' && Number.isFinite(vb);
    if (!aValid && !bValid) return a.name.localeCompare(b.name);
    if (!aValid) return 1;
    if (!bValid) return -1;
    return sortDir === 'desc' ? vb - va : va - vb;
  });

  const validVals = filtered
    .map((c) => c.latest[metricKey]?.value)
    .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  const minVal = validVals.length > 0 ? Math.min(...validVals) : 0;
  const maxVal = validVals.length > 0 ? Math.max(...validVals) : 1;

  return filtered.map((country, idx) => {
    const latest = country.latest[metricKey];
    const value = latest ? latest.value : null;
    const year = latest ? latest.year : null;
    const delta = computeTrendDelta(country.series[metricKey], metricCfg.deltaKind);

    let barPct = 0;
    if (value !== null) {
      if (metricKey === 'gdpGrowth') {
        const span = Math.max(1, maxVal - Math.min(0, minVal));
        barPct = Math.max(8, Math.min(100, ((value - Math.min(0, minVal)) / span) * 100));
      } else {
        barPct = maxVal > 0 ? Math.max(6, Math.min(100, (value / maxVal) * 100)) : 0;
      }
    }

    return {
      rank: idx + 1,
      country,
      value,
      year,
      deltaText: delta.text,
      deltaPositive: delta.positive,
      barPct: Number(barPct.toFixed(1)),
    };
  });
}

// Deterministic fallback seed records per region so initial load & offline environments render immediately
function makeRecord(
  iso3: string,
  iso2: string,
  name: string,
  capitalCity: string,
  incomeLevel: string,
  gdpB: number[],
  gdpGrowth: number[],
  gdpCapK: number[],
  lifeExp: number[],
  internetPct: number[]
): CountryDevelopmentRecord {
  const years = [2019, 2020, 2021, 2022, 2023, 2024];
  const build = (arr: number[], mult = 1): YearlyPoint[] =>
    years.map((year, i) => ({ year, value: Number((arr[i] * mult).toFixed(2)) }));

  const series: Record<DevelopmentMetricKey, YearlyPoint[]> = {
    gdp: build(gdpB, 1e9),
    gdpGrowth: build(gdpGrowth, 1),
    gdpPerCapita: build(gdpCapK, 1000),
    lifeExpectancy: build(lifeExp, 1),
    internetUsers: build(internetPct, 1),
  };

  return {
    iso3,
    iso2,
    name,
    capitalCity,
    incomeLevel,
    series,
    latest: {
      gdp: series.gdp[series.gdp.length - 1],
      gdpGrowth: series.gdpGrowth[series.gdpGrowth.length - 1],
      gdpPerCapita: series.gdpPerCapita[series.gdpPerCapita.length - 1],
      lifeExpectancy: series.lifeExpectancy[series.lifeExpectancy.length - 1],
      internetUsers: series.internetUsers[series.internetUsers.length - 1],
    },
  };
}

export const FALLBACK_COUNTRIES_BY_REGION: Record<string, CountryDevelopmentRecord[]> = {
  ECS: [
    makeRecord('DEU', 'DE', 'Germany', 'Berlin', 'High income', [3957, 3940, 4348, 4164, 4526, 4659], [1.0, -4.1, 3.7, 1.4, -0.3, -0.2], [47.6, 47.4, 52.3, 49.7, 54.3, 55.8], [81.3, 81.1, 80.8, 80.7, 81.2, 81.4], [88.1, 89.8, 91.4, 91.6, 92.5, 93.2]),
    makeRecord('GBR', 'GB', 'United Kingdom', 'London', 'High income', [2851, 2697, 3143, 3114, 3381, 3644], [1.6, -10.3, 8.6, 4.8, 0.4, 1.1], [42.7, 40.2, 46.9, 46.1, 49.5, 52.6], [81.4, 80.4, 80.7, 81.1, 81.3, 81.6], [92.5, 94.8, 95.3, 95.8, 96.3, 96.7]),
    makeRecord('FRA', 'FR', 'France', 'Paris', 'High income', [2729, 2648, 2966, 2796, 3052, 3162], [1.9, -7.6, 6.8, 2.6, 1.1, 1.2], [40.5, 39.2, 43.8, 41.2, 44.7, 46.2], [82.8, 82.2, 82.3, 82.2, 82.9, 83.1], [83.3, 84.7, 86.1, 85.3, 86.8, 87.6]),
    makeRecord('SWE', 'SE', 'Sweden', 'Stockholm', 'High income', [534, 547, 640, 590, 585, 610], [2.5, -2.0, 5.9, 1.5, -0.3, 1.0], [51.9, 52.8, 61.4, 56.3, 55.5, 57.7], [83.1, 82.4, 83.1, 83.1, 83.3, 83.5], [94.5, 94.5, 88.3, 95.0, 95.7, 96.2]),
    makeRecord('NOR', 'NO', 'Norway', 'Oslo', 'High income', [409, 368, 503, 594, 486, 484], [1.1, -1.3, 3.9, 3.2, 0.1, 2.1], [76.4, 68.3, 93.1, 108.7, 87.9, 86.8], [82.9, 83.2, 83.2, 82.6, 83.1, 83.4], [98.0, 97.0, 99.0, 99.0, 99.0, 99.2]),
    makeRecord('DNK', 'DK', 'Denmark', 'Copenhagen', 'High income', [347, 356, 406, 400, 405, 425], [1.7, -1.8, 7.4, 1.5, 2.5, 3.7], [59.6, 61.0, 69.3, 67.8, 68.0, 71.0], [81.5, 81.6, 81.4, 81.3, 81.8, 82.0], [98.0, 96.5, 98.9, 97.9, 98.8, 99.1]),
    makeRecord('CHE', 'CH', 'Switzerland', 'Bern', 'High income', [721, 742, 815, 818, 885, 937], [1.1, -2.1, 5.4, 3.0, 0.7, 1.3], [84.1, 85.8, 93.6, 93.2, 99.6, 104.0], [83.9, 83.0, 83.8, 83.5, 84.0, 84.3], [93.1, 94.2, 95.6, 96.4, 97.3, 97.8]),
  ],
  EAS: [
    makeRecord('JPN', 'JP', 'Japan', 'Tokyo', 'High income', [5118, 5056, 5039, 4256, 4213, 4026], [-0.4, -4.2, 2.7, 1.2, 1.7, 0.1], [40.4, 40.0, 40.1, 34.0, 33.8, 32.5], [84.4, 84.6, 84.5, 84.0, 84.1, 84.3], [92.7, 90.2, 82.9, 84.9, 86.2, 87.4]),
    makeRecord('KOR', 'KR', 'Korea, Rep.', 'Seoul', 'High income', [1651, 1644, 1818, 1674, 1713, 1870], [2.3, -0.7, 4.6, 2.7, 1.4, 2.0], [31.9, 31.7, 35.1, 32.4, 33.1, 36.1], [83.2, 83.4, 83.5, 82.7, 83.5, 83.7], [96.2, 96.5, 97.6, 97.2, 97.4, 97.8]),
    makeRecord('AUS', 'AU', 'Australia', 'Canberra', 'High income', [1392, 1328, 1559, 1693, 1728, 1752], [2.2, -0.1, 2.1, 4.2, 3.4, 1.4], [54.9, 51.8, 60.7, 65.1, 64.8, 64.4], [82.9, 83.2, 83.3, 83.2, 83.1, 83.4], [88.2, 89.6, 95.0, 94.9, 96.2, 96.8]),
    makeRecord('SGP', 'SG', 'Singapore', 'Singapore', 'High income', [377, 349, 435, 509, 501, 547], [1.3, -3.9, 9.7, 3.8, 1.1, 4.4], [66.1, 61.4, 79.7, 90.3, 84.7, 90.7], [83.6, 83.7, 83.1, 82.9, 83.5, 83.8], [88.9, 92.0, 96.9, 96.0, 94.3, 95.8]),
    makeRecord('IDN', 'ID', 'Indonesia', 'Jakarta', 'Upper middle income', [1119, 1059, 1187, 1319, 1371, 1396], [5.0, -2.1, 3.7, 5.3, 5.1, 5.0], [4.1, 3.9, 4.3, 4.7, 4.9, 4.9], [70.5, 68.8, 67.6, 70.9, 71.1, 71.4], [47.7, 53.7, 62.1, 66.5, 69.2, 72.1]),
  ],
  NAC: [
    makeRecord('USA', 'US', 'United States', 'Washington, D.C.', 'High income', [21540, 21354, 23681, 26007, 27721, 29185], [2.6, -2.2, 6.1, 2.5, 2.9, 2.8], [65.6, 64.4, 71.3, 78.0, 82.8, 86.6], [78.8, 77.0, 76.3, 77.4, 78.4, 79.1], [89.4, 90.6, 91.8, 92.2, 93.1, 93.8]),
    makeRecord('CAN', 'CA', 'Canada', 'Ottawa', 'High income', [1743, 1656, 2022, 2161, 2142, 2241], [1.9, -5.0, 6.0, 4.2, 1.5, 1.5], [46.4, 43.5, 52.9, 55.5, 53.4, 54.3], [82.2, 81.7, 81.6, 81.3, 81.7, 82.1], [91.6, 92.3, 92.8, 94.0, 94.4, 94.8]),
  ],
  LCN: [
    makeRecord('BRA', 'BR', 'Brazil', 'Brasilia', 'Upper middle income', [1873, 1476, 1671, 1952, 2174, 2179], [1.2, -3.3, 4.8, 3.0, 3.2, 3.4], [8.8, 6.9, 7.8, 9.1, 10.3, 10.3], [75.3, 74.0, 72.8, 74.9, 75.8, 76.1], [73.9, 81.3, 80.7, 80.5, 84.2, 85.4]),
    makeRecord('MEX', 'MX', 'Mexico', 'Mexico City', 'Upper middle income', [1305, 1121, 1317, 1466, 1789, 1853], [-0.4, -8.4, 6.0, 3.7, 3.3, 1.5], [10.4, 8.9, 10.4, 11.4, 13.8, 14.2], [74.2, 70.1, 70.2, 74.8, 75.1, 75.4], [70.1, 72.0, 75.6, 78.6, 81.2, 82.5]),
    makeRecord('CHL', 'CL', 'Chile', 'Santiago', 'High income', [279, 254, 316, 302, 336, 330], [0.6, -6.1, 11.3, 2.1, 0.2, 2.6], [14.6, 13.2, 16.2, 15.4, 17.1, 16.7], [80.3, 79.4, 78.9, 79.5, 81.2, 81.4], [86.0, 88.3, 90.2, 90.7, 94.1, 94.7]),
    makeRecord('COL', 'CO', 'Colombia', 'Bogota', 'Upper middle income', [323, 270, 319, 345, 364, 419], [3.2, -7.2, 10.8, 7.3, 0.6, 1.7], [6.4, 5.3, 6.2, 6.7, 7.0, 7.9], [76.8, 74.8, 72.8, 76.5, 77.7, 77.9], [65.0, 69.8, 73.0, 72.8, 77.3, 78.8]),
  ],
  MEA: [
    makeRecord('SAU', 'SA', 'Saudi Arabia', 'Riyadh', 'High income', [839, 734, 874, 1109, 1068, 1238], [1.1, -3.6, 5.1, 7.5, -0.8, 1.3], [27.9, 24.0, 28.4, 34.5, 32.1, 35.1], [77.3, 76.2, 76.9, 77.9, 78.7, 79.0], [95.7, 97.9, 100.0, 100.0, 100.0, 100.0]),
    makeRecord('ARE', 'AE', 'United Arab Emirates', 'Abu Dhabi', 'High income', [418, 349, 415, 507, 514, 537], [1.1, -5.0, 4.4, 7.5, 3.6, 3.8], [45.4, 37.6, 44.3, 53.7, 50.2, 49.5], [79.7, 78.9, 78.7, 79.2, 82.9, 83.1], [99.1, 100.0, 100.0, 100.0, 100.0, 100.0]),
    makeRecord('ISR', 'IL', 'Israel', 'Jerusalem', 'High income', [402, 413, 489, 525, 514, 540], [3.8, -2.0, 9.4, 6.3, 1.8, 0.9], [44.4, 44.8, 52.1, 55.0, 52.6, 54.2], [82.8, 82.6, 82.5, 82.7, 83.2, 83.4], [86.8, 90.1, 90.3, 91.2, 92.2, 93.0]),
    makeRecord('EGY', 'EG', 'Egypt, Arab Rep.', 'Cairo', 'Lower middle income', [318, 384, 425, 477, 396, 389], [5.5, 3.6, 3.3, 6.6, 3.8, 2.4], [3.0, 3.6, 3.9, 4.3, 3.5, 3.3], [71.2, 69.8, 70.2, 71.0, 71.6, 71.9], [57.3, 71.9, 72.2, 72.2, 72.7, 73.5]),
  ],
  SAS: [
    makeRecord('IND', 'IN', 'India', 'New Delhi', 'Lower middle income', [2836, 2675, 3167, 3353, 3568, 3913], [3.9, -5.8, 9.7, 7.0, 8.2, 6.5], [2.0, 1.9, 2.2, 2.4, 2.5, 2.7], [70.9, 70.2, 67.2, 67.7, 72.0, 72.3], [29.5, 43.0, 46.3, 51.5, 55.9, 59.2]),
    makeRecord('BGD', 'BD', 'Bangladesh', 'Dhaka', 'Lower middle income', [351, 374, 416, 460, 437, 450], [7.9, 3.4, 6.9, 7.1, 5.8, 4.2], [2.1, 2.2, 2.5, 2.7, 2.5, 2.6], [72.6, 72.0, 72.4, 73.7, 74.7, 75.0], [23.8, 28.0, 38.9, 41.8, 44.5, 47.0]),
    makeRecord('PAK', 'PK', 'Pakistan', 'Islamabad', 'Lower middle income', [321, 300, 348, 375, 338, 373], [2.5, -1.3, 6.5, 4.8, -0.0, 2.5], [1.4, 1.3, 1.5, 1.6, 1.4, 1.5], [66.8, 66.3, 66.1, 66.4, 67.6, 67.9], [17.1, 21.0, 25.0, 27.4, 32.9, 36.2]),
    makeRecord('LKA', 'LK', 'Sri Lanka', 'Colombo', 'Lower middle income', [89, 85, 89, 74, 84, 99], [-0.2, -4.6, 4.2, -7.3, -2.3, 5.0], [4.1, 3.9, 4.0, 3.3, 3.8, 4.5], [76.0, 76.4, 76.4, 76.6, 77.5, 77.8], [34.1, 35.0, 44.5, 50.1, 51.2, 53.5]),
  ],
  SSF: [
    makeRecord('ZAF', 'ZA', 'South Africa', 'Pretoria', 'Upper middle income', [389, 338, 420, 407, 381, 400], [0.3, -6.2, 5.0, 1.9, 0.7, 0.6], [6.6, 5.7, 7.0, 6.8, 6.0, 6.3], [66.2, 65.3, 62.3, 61.5, 66.1, 66.5], [68.2, 70.0, 72.3, 74.7, 75.7, 77.0]),
    makeRecord('NGA', 'NG', 'Nigeria', 'Abuja', 'Lower middle income', [475, 432, 441, 473, 364, 188], [2.2, -1.8, 3.6, 3.3, 2.9, 3.4], [2.3, 2.1, 2.1, 2.2, 1.6, 0.8], [52.9, 52.9, 52.7, 53.6, 54.5, 54.9], [31.5, 35.5, 39.2, 42.1, 45.4, 48.0]),
    makeRecord('KEN', 'KE', 'Kenya', 'Nairobi', 'Lower middle income', [100, 101, 110, 114, 108, 124], [5.1, -0.3, 7.6, 4.9, 5.6, 4.5], [2.0, 1.9, 2.1, 2.1, 1.9, 2.2], [62.9, 62.7, 61.4, 62.1, 63.6, 63.9], [22.6, 29.5, 32.7, 40.8, 42.0, 44.5]),
    makeRecord('ETH', 'ET', 'Ethiopia', 'Addis Ababa', 'Low income', [96, 108, 111, 127, 164, 120], [8.4, 6.1, 5.6, 5.3, 6.6, 7.3], [0.8, 0.9, 0.9, 1.0, 1.3, 0.9], [65.8, 65.4, 65.0, 65.6, 67.3, 67.7], [15.4, 16.7, 19.4, 21.8, 24.5, 27.1]),
  ],
};
