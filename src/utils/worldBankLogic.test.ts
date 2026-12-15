import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FALLBACK_COUNTRIES_BY_REGION,
  buildMultiIndicatorEndpoint,
  buildRegionCountriesEndpoint,
  computeTrendDelta,
  formatCompactMetric,
  formatMetricValue,
  parseWorldBankCountries,
  parseWorldBankMultiIndicator,
  parseWorldBankRegions,
  rankCountriesByMetric,
  selectFeaturedCountryCodes,
} from './worldBankLogic';

test('parseWorldBankRegions parses primary regions and puts ECS first', () => {
  const sample = [
    { page: '1', pages: '1', per_page: '50', total: '4' },
    [
      { id: '', code: 'AFE', iso2code: 'ZH', name: 'Africa Eastern and Southern' },
      { id: '1', code: 'EAS', iso2code: 'Z4', name: 'East Asia & Pacific' },
      { id: '2', code: 'ECS', iso2code: 'Z7', name: 'Europe & Central Asia' },
      { id: '5', code: 'NAC', iso2code: 'XU', name: 'North America' },
      { id: '2', code: 'ECS', iso2code: 'Z7', name: 'Europe & Central Asia' },
    ],
  ];
  const regions = parseWorldBankRegions(sample);
  assert.equal(regions.length, 3);
  assert.equal(regions[0].code, 'ECS');
  assert.equal(regions[1].code, 'EAS');
  assert.equal(regions[2].code, 'NAC');
});

test('parseWorldBankCountries skips aggregates and maps metadata', () => {
  const sample = [
    { page: 1 },
    [
      {
        id: 'SWE',
        iso2Code: 'SE',
        name: 'Sweden',
        capitalCity: 'Stockholm',
        incomeLevel: { id: 'HIC', value: 'High income' },
      },
      {
        id: 'AGG',
        iso2Code: 'A0',
        name: 'Aggregate Region',
        capitalCity: '',
        incomeLevel: { id: 'NA', value: 'Aggregates' },
      },
    ],
  ];
  const parsed = parseWorldBankCountries(sample);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].iso3, 'SWE');
  assert.equal(parsed[0].capitalCity, 'Stockholm');
});

test('selectFeaturedCountryCodes prioritizes major economies in region', () => {
  const countries = [
    { iso3: 'ALB', iso2: 'AL', name: 'Albania', capitalCity: 'Tirane', incomeLevel: 'Upper middle' },
    { iso3: 'SWE', iso2: 'SE', name: 'Sweden', capitalCity: 'Stockholm', incomeLevel: 'High income' },
    { iso3: 'DEU', iso2: 'DE', name: 'Germany', capitalCity: 'Berlin', incomeLevel: 'High income' },
  ];
  const codes = selectFeaturedCountryCodes(countries, 'ECS', 3);
  assert.deepEqual(codes, ['DEU', 'SWE', 'ALB']);
});

test('parseWorldBankMultiIndicator builds sorted time series and latest snapshot', () => {
  const countries = [
    { iso3: 'SWE', iso2: 'SE', name: 'Sweden', capitalCity: 'Stockholm', incomeLevel: 'High income' },
  ];
  const payload = [
    { page: 1 },
    [
      {
        indicator: { id: 'NY.GDP.MKTP.CD' },
        country: { id: 'SE', value: 'Sweden' },
        countryiso3code: 'SWE',
        date: '2024',
        value: 610000000000,
      },
      {
        indicator: { id: 'NY.GDP.MKTP.CD' },
        country: { id: 'SE', value: 'Sweden' },
        countryiso3code: 'SWE',
        date: '2020',
        value: 547000000000,
      },
      {
        indicator: { id: 'NY.GDP.MKTP.KD.ZG' },
        country: { id: 'SE', value: 'Sweden' },
        countryiso3code: 'SWE',
        date: '2024',
        value: 1.0,
      },
      {
        indicator: { id: 'SP.DYN.LE00.IN' },
        country: { id: 'SE', value: 'Sweden' },
        countryiso3code: 'SWE',
        date: '2023',
        value: null,
      },
    ],
  ];

  const records = parseWorldBankMultiIndicator(payload, countries);
  assert.equal(records.length, 1);
  assert.deepEqual(
    records[0].series.gdp.map((p) => p.year),
    [2020, 2024]
  );
  assert.equal(records[0].latest.gdp?.value, 610000000000);
  assert.equal(records[0].latest.gdpGrowth?.value, 1.0);
  assert.equal(records[0].latest.lifeExpectancy, null);
});

test('rankCountriesByMetric ranks descending/ascending and filters by query', () => {
  const ecs = FALLBACK_COUNTRIES_BY_REGION.ECS;
  const desc = rankCountriesByMetric(ecs, 'gdp', 'desc');
  assert.equal(desc[0].country.iso3, 'DEU');
  assert.equal(desc[0].rank, 1);
  assert.equal(desc[0].barPct, 100);

  const asc = rankCountriesByMetric(ecs, 'gdpPerCapita', 'asc');
  assert.equal(asc[0].country.iso3, 'FRA');

  const filtered = rankCountriesByMetric(ecs, 'lifeExpectancy', 'desc', 'stockholm');
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].country.iso3, 'SWE');
});

test('formatting and delta helpers produce readable metrics and valid endpoints', () => {
  assert.equal(formatMetricValue(4659000000000, 'gdp'), '$4.66T');
  assert.equal(formatMetricValue(610100000000, 'gdp'), '$610.1B');
  assert.equal(formatMetricValue(57700, 'gdpPerCapita'), '$57,700');
  assert.equal(formatMetricValue(2.4, 'gdpGrowth'), '+2.4%');
  assert.equal(formatMetricValue(83.5, 'lifeExpectancy'), '83.5 yrs');
  assert.equal(formatMetricValue(96.2, 'internetUsers'), '96.2%');
  assert.equal(formatCompactMetric(4659000000000, 'gdp'), '$4.7T');
  assert.equal(formatCompactMetric(57700, 'gdpPerCapita'), '$57.7k');

  const delta = computeTrendDelta(
    [
      { year: 2020, value: 100 },
      { year: 2024, value: 125 },
    ],
    'pct'
  );
  assert.deepEqual(delta, { text: '+25.0%', positive: true });

  assert.match(buildRegionCountriesEndpoint('ECS'), /region=ECS/);
  assert.match(buildMultiIndicatorEndpoint(['SWE', 'NOR']), /SWE;NOR.*NY\.GDP\.MKTP\.CD/);
});
