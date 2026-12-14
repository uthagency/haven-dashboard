import React, { useEffect, useRef, useState } from 'react';
import {
  LiveLocationData,
  SCANDI_CITIES,
  ScandiWeatherCity,
  WeatherIconKind,
  degreesToCompass,
  formatTempValue,
  formatWindSpeed,
  wmoCodeToCondition,
} from '../utils/havenLogic';
import {
  CloudIcon,
  CloudSunIcon,
  MistIcon,
  RainIcon,
  SnowIcon,
  SunIcon,
  WindIcon,
} from './Icons';

interface WeatherCardProps {
  unit: 'C' | 'F';
  introAnim: boolean;
  liveLocation?: LiveLocationData | null;
  autoSyncLocation?: boolean;
  onCityChange?: (city: ScandiWeatherCity) => void;
}

function WeatherGlyph({ kind }: { kind: WeatherIconKind }) {
  switch (kind) {
    case 'clear':
      return <SunIcon className="w-[1.9rem] h-[1.9rem]" />;
    case 'partly-cloudy':
      return <CloudSunIcon className="w-[1.9rem] h-[1.9rem]" />;
    case 'cloudy':
      return <CloudIcon className="w-[1.9rem] h-[1.9rem]" />;
    case 'rain':
      return <RainIcon className="w-[1.9rem] h-[1.9rem]" />;
    case 'snow':
      return <SnowIcon className="w-[1.9rem] h-[1.9rem]" />;
    case 'mist':
      return <MistIcon className="w-[1.9rem] h-[1.9rem]" />;
  }
}

export const WeatherCard: React.FC<WeatherCardProps> = ({
  unit,
  introAnim,
  liveLocation = null,
  autoSyncLocation = true,
  onCityChange,
}) => {
  const [cityIndex, setCityIndex] = useState(0);
  const [weatherByCity, setWeatherByCity] = useState<Record<string, ScandiWeatherCity>>(() =>
    Object.fromEntries(SCANDI_CITIES.map((c) => [c.id, c]))
  );
  const autoSelectedLiveRef = useRef(false);

  const citiesList: ScandiWeatherCity[] =
    liveLocation && autoSyncLocation
      ? [
          {
            id: 'local',
            name: liveLocation.placeName ?? 'Local',
            lat: liveLocation.lat,
            lon: liveLocation.lon,
            tempC: weatherByCity.local?.tempC ?? SCANDI_CITIES[0].tempC,
            condition: weatherByCity.local?.condition ?? 'Local sky',
            windKmh: weatherByCity.local?.windKmh ?? 10,
            windDir: weatherByCity.local?.windDir ?? 'W',
            icon: weatherByCity.local?.icon ?? 'partly-cloudy',
          },
          ...SCANDI_CITIES,
        ]
      : SCANDI_CITIES;

  // Automatically jump to live local weather once a real-time location fix arrives
  useEffect(() => {
    if (liveLocation && autoSyncLocation && !autoSelectedLiveRef.current) {
      autoSelectedLiveRef.current = true;
      setCityIndex(0);
    }
    if (!liveLocation || !autoSyncLocation) {
      autoSelectedLiveRef.current = false;
    }
  }, [liveLocation, autoSyncLocation]);

  const safeIndex = cityIndex % citiesList.length;
  const baseCity = citiesList[safeIndex];
  const current =
    baseCity.id === 'local'
      ? {
          ...(weatherByCity.local ?? baseCity),
          name: liveLocation?.placeName ?? 'Local',
          lat: baseCity.lat,
          lon: baseCity.lon,
        }
      : weatherByCity[baseCity.id] ?? baseCity;

  useEffect(() => {
    const controller = new AbortController();
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${baseCity.lat}&longitude=${baseCity.lon}&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m&wind_speed_unit=kmh`;

    fetch(url, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const cur = data?.current;
        if (!cur || typeof cur.temperature_2m !== 'number') return;
        const mapped = wmoCodeToCondition(Number(cur.weather_code ?? 0));
        const dir = degreesToCompass(Number(cur.wind_direction_10m ?? 0));
        setWeatherByCity((prev) => ({
          ...prev,
          [baseCity.id]: {
            ...baseCity,
            tempC: Math.round(cur.temperature_2m),
            condition: mapped.condition,
            icon: mapped.icon,
            windKmh: Math.round(Number(cur.wind_speed_10m ?? baseCity.windKmh)),
            windDir: dir,
          },
        }));
      })
      .catch(() => {
        // Silent fallback to deterministic Scandinavian weather preset
      });

    return () => controller.abort();
  }, [baseCity.id, baseCity.lat, baseCity.lon]);

  const handleCycleCity = () => {
    const nextIdx = (safeIndex + 1) % citiesList.length;
    setCityIndex(nextIdx);
    const nextBase = citiesList[nextIdx];
    const nextCity = weatherByCity[nextBase.id] ?? nextBase;
    onCityChange?.(nextCity);
  };

  return (
    <button
      type="button"
      onClick={handleCycleCity}
      aria-label={`Outdoor weather in ${current.name}: ${formatTempValue(
        current.tempC,
        unit
      )}, ${current.condition}, wind ${formatWindSpeed(current.windKmh, current.windDir)}. Click to switch Scandinavian city.`}
      className={`haven-weather glass-pill ${
        introAnim ? 'intro-anim' : ''
      } px-[1.2rem] flex items-center justify-between gap-[1.1rem] text-left cursor-pointer hover:bg-white/16 transition-colors duration-200`}
    >
      <div className="flex items-center gap-[1rem] min-w-0">
        <span
          className="w-[3.8rem] h-[3.8rem] rounded-full flex items-center justify-center text-[#163832] shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]"
          style={{ background: 'var(--grad)' }}
        >
          <WeatherGlyph kind={current.icon} />
        </span>

        <div key={current.id} className="title-roll min-w-0">
          <div className="flex items-center gap-[0.5rem] whitespace-nowrap">
            <span className="text-[1.4rem] font-semibold text-white">
              {current.name}
            </span>
            <span className="text-white/40" aria-hidden="true">·</span>
            <span className="text-[1.2rem] font-medium text-white/75 truncate">
              {current.condition}
            </span>
          </div>
          <div className="flex items-center gap-[0.45rem] text-[1.15rem] font-medium text-white/68 tabular-nums mt-[0.1rem] whitespace-nowrap">
            <WindIcon className="w-[1.2rem] h-[1.2rem] text-[#8ef0d6] shrink-0" />
            <span>Wind {formatWindSpeed(current.windKmh, current.windDir)}</span>
          </div>
        </div>
      </div>

      <span className="text-[2.2rem] font-semibold text-white tabular-nums shrink-0 pl-[0.3rem]">
        {formatTempValue(current.tempC, unit)}
      </span>
    </button>
  );
};
