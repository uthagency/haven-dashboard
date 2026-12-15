export type RoomId = 'favorites' | 'living' | 'kitchen' | 'bathroom' | 'bedroom';
export type RailId = 'home' | 'lighting' | 'climate' | 'security' | 'settings';

export interface RoomConfig {
  id: RoomId;
  label: string;
  cameraTitle: string;
  cameraType: 'video' | 'still';
  cameraSrc: string;
  dialTitle: string;
  dialTargetLabel: string;
  dialMin: number;
  dialMax: number;
  ambientTemp: number;
  initialDialValue: number;
  modeHeatLabel: string;
  modeCoolLabel: string;
  sceneName: string;
  sceneTargetTemp: number;
  sceneTargetBrightness: number;
  applianceTitle: string;
  applianceIdleLabel: string;
  applianceActiveVerb: string;
  applianceKind: 'vacuum' | 'dishwasher' | 'towel' | 'purifier';
  lightsTitle: string;
  initialBrightness: number;
}

export interface RoomRuntimeState {
  dialValue: number;
  dialOn: boolean;
  lightsOn: boolean;
  brightness: number;
  applianceOn: boolean;
  applianceProgress: number;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  durationSec: number;
  cover: string;
}

export const ASSETS = {
  roomVideo:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261118_005751_ccbea518-0364-45d9-8951-be0c8e36bd0a.mp4',
  roomStill:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_005657_e8371ddf-b918-4539-b7c2-07cd5010e4e6.png&w=1920&q=85',
  kitchenCam:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_005653_23f1bd6a-f11f-492b-99af-c726f290bb4e.png&w=1100&q=85',
  bathroomCam:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_005653_c18141e3-13e9-4ca0-b182-094207ea14b2.png&w=1100&q=85',
  bedroomCam:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_005652_b7c02446-6122-4a60-bf93-2f968214b55e.png&w=1100&q=85',
};

export const TRACKS: Track[] = [
  {
    id: 'slow-bloom',
    title: 'Slow Bloom',
    artist: 'Nami',
    durationSec: 204, // 3:24
    cover:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_005653_8b53b6f2-a379-434c-9c37-3766a3c6ae3f.png&w=400&q=85',
  },
  {
    id: 'sea-glass',
    title: 'Sea Glass',
    artist: 'Oda Marin',
    durationSec: 248, // 4:08
    cover:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_005653_bd9be7e9-7cc8-4336-9688-ba74f5a13e75.png&w=400&q=85',
  },
  {
    id: 'fern-light',
    title: 'Fern Light',
    artist: 'Juniper',
    durationSec: 226, // 3:46
    cover:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_005653_60c08159-38f9-4ed3-a13d-e9c65cee4f7b.png&w=400&q=85',
  },
];

export const ROOM_CONFIGS: Record<RoomId, RoomConfig> = {
  favorites: {
    id: 'favorites',
    label: 'Favorites',
    cameraTitle: 'Living room',
    cameraType: 'video',
    cameraSrc: ASSETS.roomVideo,
    dialTitle: 'Thermostat',
    dialTargetLabel: 'Target temperature',
    dialMin: 16,
    dialMax: 30,
    ambientTemp: 20,
    initialDialValue: 22,
    modeHeatLabel: 'Heating',
    modeCoolLabel: 'Cooling',
    sceneName: 'Morning',
    sceneTargetTemp: 22,
    sceneTargetBrightness: 86,
    applianceTitle: 'Robot vacuum',
    applianceIdleLabel: 'Docked',
    applianceActiveVerb: 'Cleaning',
    applianceKind: 'vacuum',
    lightsTitle: 'Ceiling lights',
    initialBrightness: 72,
  },
  living: {
    id: 'living',
    label: 'Living room',
    cameraTitle: 'Living room',
    cameraType: 'video',
    cameraSrc: ASSETS.roomVideo,
    dialTitle: 'Thermostat',
    dialTargetLabel: 'Target temperature',
    dialMin: 16,
    dialMax: 30,
    ambientTemp: 20,
    initialDialValue: 22,
    modeHeatLabel: 'Heating',
    modeCoolLabel: 'Cooling',
    sceneName: 'Morning',
    sceneTargetTemp: 22,
    sceneTargetBrightness: 86,
    applianceTitle: 'Robot vacuum',
    applianceIdleLabel: 'Docked',
    applianceActiveVerb: 'Cleaning',
    applianceKind: 'vacuum',
    lightsTitle: 'Ceiling lights',
    initialBrightness: 72,
  },
  kitchen: {
    id: 'kitchen',
    label: 'Kitchen',
    cameraTitle: 'Kitchen',
    cameraType: 'still',
    cameraSrc: ASSETS.kitchenCam,
    dialTitle: 'Oven',
    dialTargetLabel: 'Target oven temp',
    dialMin: 50,
    dialMax: 250,
    ambientTemp: 24,
    initialDialValue: 180,
    modeHeatLabel: 'Preheating',
    modeCoolLabel: 'Cooling',
    sceneName: 'Breakfast',
    sceneTargetTemp: 180,
    sceneTargetBrightness: 90,
    applianceTitle: 'Dishwasher',
    applianceIdleLabel: 'Idle',
    applianceActiveVerb: 'Washing',
    applianceKind: 'dishwasher',
    lightsTitle: 'Pendant lights',
    initialBrightness: 84,
  },
  bathroom: {
    id: 'bathroom',
    label: 'Bathroom',
    cameraTitle: 'Bathroom',
    cameraType: 'still',
    cameraSrc: ASSETS.bathroomCam,
    dialTitle: 'Floor heat',
    dialTargetLabel: 'Target floor temp',
    dialMin: 16,
    dialMax: 30,
    ambientTemp: 22,
    initialDialValue: 26,
    modeHeatLabel: 'Heating',
    modeCoolLabel: 'Cooling',
    sceneName: 'Spa',
    sceneTargetTemp: 28,
    sceneTargetBrightness: 56,
    applianceTitle: 'Towel warmer',
    applianceIdleLabel: 'Off',
    applianceActiveVerb: 'Warming',
    applianceKind: 'towel',
    lightsTitle: 'Mirror light',
    initialBrightness: 68,
  },
  bedroom: {
    id: 'bedroom',
    label: 'Bedroom',
    cameraTitle: 'Bedroom',
    cameraType: 'still',
    cameraSrc: ASSETS.bedroomCam,
    dialTitle: 'Thermostat',
    dialTargetLabel: 'Target temperature',
    dialMin: 16,
    dialMax: 30,
    ambientTemp: 21,
    initialDialValue: 19,
    modeHeatLabel: 'Heating',
    modeCoolLabel: 'Cooling',
    sceneName: 'Wind down',
    sceneTargetTemp: 19,
    sceneTargetBrightness: 38,
    applianceTitle: 'Air purifier',
    applianceIdleLabel: 'Standby',
    applianceActiveVerb: 'Purifying',
    applianceKind: 'purifier',
    lightsTitle: 'Bedside lamps',
    initialBrightness: 46,
  },
};

export const ROOM_ORDER: RoomId[] = ['favorites', 'living', 'kitchen', 'bathroom', 'bedroom'];

export function createInitialRoomsState(): Record<RoomId, RoomRuntimeState> {
  return {
    favorites: {
      dialValue: ROOM_CONFIGS.favorites.initialDialValue,
      dialOn: true,
      lightsOn: true,
      brightness: ROOM_CONFIGS.favorites.initialBrightness,
      applianceOn: false,
      applianceProgress: 0,
    },
    living: {
      dialValue: ROOM_CONFIGS.living.initialDialValue,
      dialOn: true,
      lightsOn: true,
      brightness: ROOM_CONFIGS.living.initialBrightness,
      applianceOn: false,
      applianceProgress: 0,
    },
    kitchen: {
      dialValue: ROOM_CONFIGS.kitchen.initialDialValue,
      dialOn: true,
      lightsOn: true,
      brightness: ROOM_CONFIGS.kitchen.initialBrightness,
      applianceOn: false,
      applianceProgress: 0,
    },
    bathroom: {
      dialValue: ROOM_CONFIGS.bathroom.initialDialValue,
      dialOn: true,
      lightsOn: true,
      brightness: ROOM_CONFIGS.bathroom.initialBrightness,
      applianceOn: false,
      applianceProgress: 0,
    },
    bedroom: {
      dialValue: ROOM_CONFIGS.bedroom.initialDialValue,
      dialOn: true,
      lightsOn: true,
      brightness: ROOM_CONFIGS.bedroom.initialBrightness,
      applianceOn: false,
      applianceProgress: 0,
    },
  };
}

/**
 * Clamp a number between min and max inclusive.
 */
export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

/**
 * Maps a dial value in [min, max] to an angle in degrees in [-135, +135],
 * where 0 deg is 12 o'clock (top) and the 90 deg gap is at the bottom.
 */
export function dialValueToAngle(value: number, min: number, max: number): number {
  const ratio = clamp((value - min) / (max - min || 1), 0, 1);
  return -135 + ratio * 270;
}

/**
 * Converts a pointer offset (dx, dy) relative to the dial center into a rounded
 * dial value in [min, max] across the 270 deg sweep (-135 to +135 from top).
 */
export function pointerOffsetToDialValue(
  dx: number,
  dy: number,
  min: number,
  max: number
): number {
  // atan2(dx, -dy) gives 0 deg at top (12 o'clock), +90 at right, -90 at left, +-180 at bottom.
  let angleDeg = (Math.atan2(dx, -dy) * 180) / Math.PI;
  // Snap values inside the bottom dead zone (-180..-135 or +135..+180) to the nearest end.
  if (angleDeg < -135) {
    angleDeg = -135;
  } else if (angleDeg > 135) {
    angleDeg = 135;
  }
  const ratio = (angleDeg + 135) / 270;
  return Math.round(min + ratio * (max - min));
}

/**
 * Converts a clock-referenced angle (0 deg = 12 o'clock) and radius into SVG coordinates
 * centered at (cx, cy).
 */
export function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleDegFromTop: number
): { x: number; y: number } {
  const rad = ((angleDegFromTop - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

/**
 * Builds an SVG arc path string from startAngle to endAngle (in clock degrees, 0 = top).
 */
export function describeSvgArc(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number
): string {
  const clampedEnd = Math.max(startAngle + 0.01, endAngle);
  const start = polarToCartesian(cx, cy, radius, startAngle);
  const end = polarToCartesian(cx, cy, radius, clampedEnd);
  const largeArcFlag = clampedEnd - startAngle <= 180 ? '0' : '1';
  return `M ${start.x.toFixed(3)} ${start.y.toFixed(3)} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x.toFixed(3)} ${end.y.toFixed(3)}`;
}

/**
 * Computes the room dim overlay opacity from brightness (1-100) and lightsOn.
 * Formula: (100 - brightness)/100 * 0.28 when on, 0.32 when lights are off.
 */
export function computeDimOpacity(brightness: number, lightsOn: boolean): number {
  if (!lightsOn) return 0.32;
  const clamped = clamp(brightness, 1, 100);
  return ((100 - clamped) / 100) * 0.28;
}

/**
 * Computes the sun glow overlay opacity from brightness and lightsOn.
 */
export function computeSunGlowOpacity(brightness: number, lightsOn: boolean): number {
  if (!lightsOn) return 0.08;
  return clamp(0.15 + (brightness / 100) * 0.85, 0.15, 1);
}

/**
 * Determines the thermostat status label & tone.
 */
export function getThermostatStatus(
  dialOn: boolean,
  dialValue: number,
  config: RoomConfig
): { label: string; tone: 'heating' | 'cooling' | 'off' } {
  if (!dialOn) return { label: 'Off', tone: 'off' };
  if (config.id === 'kitchen') {
    return dialValue >= config.ambientTemp
      ? { label: config.modeHeatLabel, tone: 'heating' }
      : { label: config.modeCoolLabel, tone: 'cooling' };
  }
  if (dialValue >= config.ambientTemp) {
    return { label: config.modeHeatLabel, tone: 'heating' };
  }
  return { label: config.modeCoolLabel, tone: 'cooling' };
}

/**
 * Formats seconds as m:ss (e.g. 72 -> "1:12").
 */
export function formatMusicTime(totalSeconds: number): string {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/**
 * Formats a Date into HH:MM:SS for the REC overlay clock.
 */
export function formatRecClock(date: Date): string {
  const hh = date.getHours().toString().padStart(2, '0');
  const mm = date.getMinutes().toString().padStart(2, '0');
  const ss = date.getSeconds().toString().padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

/**
 * Decides previous-track behavior: restarts current track if > 5s in,
 * otherwise navigates to previous track wrapping around.
 */
export function resolvePrevTrack(
  trackIndex: number,
  elapsedSec: number,
  totalTracks: number
): { nextIndex: number; nextElapsed: number; restarted: boolean } {
  if (elapsedSec > 5) {
    return { nextIndex: trackIndex, nextElapsed: 0, restarted: true };
  }
  const prevIndex = (trackIndex - 1 + totalTracks) % totalTracks;
  return { nextIndex: prevIndex, nextElapsed: 0, restarted: false };
}

/**
 * Advances appliance cleaning/running progress by 2% per second and auto-docks at 100%.
 */
export function advanceApplianceProgress(
  currentProgress: number,
  step = 2
): { progress: number; completed: boolean } {
  const next = currentProgress + step;
  if (next >= 100) {
    return { progress: 0, completed: true };
  }
  return { progress: next, completed: false };
}

/**
 * Formats temperature in Celsius or Fahrenheit when unit toggle is used in settings.
 */
export function formatTempValue(celsius: number, unit: 'C' | 'F'): string {
  if (unit === 'F') {
    return `${Math.round((celsius * 9) / 5 + 32)}°`;
  }
  return `${Math.round(celsius)}°`;
}

export type WeatherIconKind = 'clear' | 'partly-cloudy' | 'cloudy' | 'rain' | 'snow' | 'mist';

export interface ScandiWeatherCity {
  id: string;
  name: string;
  lat: number;
  lon: number;
  tempC: number;
  condition: string;
  windKmh: number;
  windDir: string;
  icon: WeatherIconKind;
}

export const SCANDI_CITIES: ScandiWeatherCity[] = [
  {
    id: 'stockholm',
    name: 'Stockholm',
    lat: 59.3293,
    lon: 18.0686,
    tempC: 4,
    condition: 'Crisp & clear',
    windKmh: 12,
    windDir: 'WSW',
    icon: 'clear',
  },
  {
    id: 'oslo',
    name: 'Oslo',
    lat: 59.9139,
    lon: 10.7522,
    tempC: 2,
    condition: 'Light frost',
    windKmh: 9,
    windDir: 'NW',
    icon: 'partly-cloudy',
  },
  {
    id: 'copenhagen',
    name: 'Copenhagen',
    lat: 55.6761,
    lon: 12.5683,
    tempC: 6,
    condition: 'Sunlit breeze',
    windKmh: 18,
    windDir: 'W',
    icon: 'partly-cloudy',
  },
  {
    id: 'bergen',
    name: 'Bergen',
    lat: 60.3913,
    lon: 5.3221,
    tempC: 5,
    condition: 'Coastal mist',
    windKmh: 21,
    windDir: 'SW',
    icon: 'mist',
  },
];

export function wmoCodeToCondition(code: number): {
  condition: string;
  icon: WeatherIconKind;
} {
  if (code === 0) return { condition: 'Crisp & clear', icon: 'clear' };
  if (code === 1 || code === 2) return { condition: 'Partly sunny', icon: 'partly-cloudy' };
  if (code === 3) return { condition: 'Overcast', icon: 'cloudy' };
  if (code === 45 || code === 48) return { condition: 'Nordic mist', icon: 'mist' };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return { condition: 'Light rain', icon: 'rain' };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { condition: 'Light snow', icon: 'snow' };
  }
  return { condition: 'Crisp air', icon: 'partly-cloudy' };
}

const COMPASS_POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;

export function degreesToCompass(deg: number): string {
  const normalized = ((deg % 360) + 360) % 360;
  const idx = Math.round(normalized / 45) % 8;
  return COMPASS_POINTS[idx];
}

export function formatWindSpeed(kmh: number, dir: string): string {
  return `${Math.round(kmh)} km/h ${dir}`;
}

export interface NetworkSpeedSnapshot {
  downloadMbps: number;
  uploadMbps: number;
  pingMs: number;
  connectionLabel: string;
}

export const INITIAL_NETWORK_SPEED: NetworkSpeedSnapshot = {
  downloadMbps: 482,
  uploadMbps: 148,
  pingMs: 9,
  connectionLabel: 'Fiber',
};

export function formatSpeedValue(mbps: number): { value: string; unit: 'Mbps' | 'Gbps' } {
  if (mbps >= 1000) {
    return { value: (mbps / 1000).toFixed(1), unit: 'Gbps' };
  }
  return { value: `${Math.round(mbps)}`, unit: 'Mbps' };
}

export function computeSpeedSample(
  measuredRttMs: number | null,
  browserDownlinkMbps: number | null,
  stepIndex: number
): NetworkSpeedSnapshot {
  const pingBase =
    measuredRttMs !== null && Number.isFinite(measuredRttMs)
      ? clamp(Math.round(measuredRttMs), 4, 48)
      : 8 + (stepIndex % 4);

  const baseDown =
    browserDownlinkMbps !== null && browserDownlinkMbps >= 10
      ? clamp(Math.round(browserDownlinkMbps * 42 + ((stepIndex * 17) % 35)), 120, 940)
      : 468 + ((stepIndex * 23) % 46);

  const uploadMbps = Math.round(baseDown * 0.31);

  return {
    downloadMbps: baseDown,
    uploadMbps,
    pingMs: pingBase,
    connectionLabel: baseDown >= 300 ? 'Fiber' : 'Wi-Fi',
  };
}

export type LocationPermissionState = 'prompt' | 'granted' | 'denied' | 'unsupported';

export interface LiveLocationData {
  lat: number;
  lon: number;
  accuracyM: number | null;
  placeName: string | null;
  updatedAt: number;
}

export function formatCoordPair(lat: number, lon: number): string {
  const latHem = lat >= 0 ? 'N' : 'S';
  const lonHem = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${latHem}, ${Math.abs(lon).toFixed(4)}° ${lonHem}`;
}

export function formatAccuracyMeters(accuracyM: number | null): string {
  if (accuracyM === null || !Number.isFinite(accuracyM)) return 'GPS';
  return `±${Math.max(1, Math.round(accuracyM))} m`;
}

export function getLocationPermissionInfo(
  permission: LocationPermissionState,
  tracking: boolean,
  hasFix: boolean
): { statusLabel: string; tone: 'live' | 'prompt' | 'denied' } {
  if (permission === 'denied' || permission === 'unsupported') {
    return {
      statusLabel: permission === 'unsupported' ? 'Unavailable' : 'Access denied',
      tone: 'denied',
    };
  }
  if (permission === 'granted' || hasFix) {
    return {
      statusLabel: tracking ? 'Live tracking' : 'Paused',
      tone: tracking ? 'live' : 'prompt',
    };
  }
  return { statusLabel: 'Permission needed', tone: 'prompt' };
}

export function findNearbyScandiCityName(lat: number, lon: number): string | null {
  for (const city of SCANDI_CITIES) {
    const dLat = Math.abs(lat - city.lat);
    const dLon = Math.abs(lon - city.lon);
    if (dLat <= 0.35 && dLon <= 0.5) {
      return city.name;
    }
  }
  return null;
}

export function extractReverseGeocodePlaceName(data: unknown): string | null {
  if (!data || typeof data !== 'object') return null;
  const features = (data as { features?: Array<{ properties?: Record<string, unknown> }> }).features;
  if (!Array.isArray(features) || features.length === 0) return null;
  const props = features[0]?.properties;
  if (!props || typeof props !== 'object') return null;
  const candidates = [
    props.city,
    props.town,
    props.village,
    props.locality,
    props.district,
    props.county,
    props.state,
    props.name,
    props.country,
  ];
  for (const item of candidates) {
    if (typeof item === 'string' && item.trim().length > 0) {
      return item.trim();
    }
  }
  return null;
}

export function formatRelativeUpdateAge(updatedAtMs: number, nowMs: number): string {
  const diffSec = Math.max(0, Math.floor((nowMs - updatedAtMs) / 1000));
  if (diffSec < 3) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  return `${Math.floor(diffMin / 60)}h ago`;
}

export interface LocationNotificationContent {
  visible: boolean;
  tone: 'prompt' | 'denied';
  title: string;
  description: string;
  primaryLabel: string;
  setupLabel: string;
}

export function getLocationNotificationContent(
  permission: LocationPermissionState,
  dismissed: boolean
): LocationNotificationContent {
  if (dismissed || permission === 'granted') {
    return {
      visible: false,
      tone: 'prompt',
      title: '',
      description: '',
      primaryLabel: '',
      setupLabel: '',
    };
  }
  if (permission === 'denied') {
    return {
      visible: true,
      tone: 'denied',
      title: 'Location permission blocked',
      description: 'Allow location in site settings to enable live GPS.',
      primaryLabel: 'Retry access',
      setupLabel: 'Setup guide',
    };
  }
  if (permission === 'unsupported') {
    return {
      visible: true,
      tone: 'denied',
      title: 'Location unavailable',
      description: 'Geolocation is not supported in this browser.',
      primaryLabel: 'Setup guide',
      setupLabel: 'Details',
    };
  }
  return {
    visible: true,
    tone: 'prompt',
    title: 'Enable real-time location',
    description: 'Enable GPS for live coordinates & local weather.',
    primaryLabel: 'Allow access',
    setupLabel: 'Setup',
  };
}

export interface LocationSetupStep {
  id: 'capability' | 'permission' | 'signal';
  title: string;
  detail: string;
  status: 'done' | 'current' | 'error' | 'pending';
}

export function getLocationSetupSteps(
  permission: LocationPermissionState,
  hasFix: boolean,
  tracking: boolean
): LocationSetupStep[] {
  const supported = permission !== 'unsupported';
  return [
    {
      id: 'capability',
      title: 'Browser Geolocation API',
      detail: supported ? 'Geolocation hardware interface ready' : 'Unavailable in this browser',
      status: supported ? 'done' : 'error',
    },
    {
      id: 'permission',
      title: 'Location access permission',
      detail:
        permission === 'granted'
          ? 'Browser access granted'
          : permission === 'denied'
          ? 'Blocked in browser site settings'
          : permission === 'unsupported'
          ? 'Cannot request permission'
          : 'Waiting for browser approval',
      status:
        permission === 'granted'
          ? 'done'
          : permission === 'denied' || permission === 'unsupported'
          ? 'error'
          : 'current',
    },
    {
      id: 'signal',
      title: 'Real-time GPS stream',
      detail:
        hasFix && tracking
          ? 'Streaming live coordinates & place lookup'
          : hasFix && !tracking
          ? 'GPS stream paused by user'
          : permission === 'granted'
          ? 'Acquiring initial coordinate fix…'
          : 'Starts automatically after permission',
      status:
        hasFix && tracking
          ? 'done'
          : permission === 'granted'
          ? 'current'
          : 'pending',
    },
  ];
}

export interface SpecularSheenParams {
  gxPct: number;
  gyPct: number;
  rimAngleDeg: number;
  sheenAlpha: number;
  streakAlpha: number;
  rimAlpha: number;
  rimTop: number;
  rimRight: number;
  rimBottom: number;
  rimLeft: number;
}

/**
 * Computes smoothed specular reflection coordinates, rim light angle, and opacities
 * from normalized pointer coordinates (nx, ny in [-1, 1]).
 */
export function computeSpecularSheenParams(
  nx: number,
  ny: number,
  active: boolean
): SpecularSheenParams {
  const cx = clamp(nx, -1, 1);
  const cy = clamp(ny, -1, 1);
  const gxPct = Number((50 + cx * 42).toFixed(2));
  const gyPct = Number((50 + cy * 42).toFixed(2));
  const rimAngleDeg = Number((132 + cx * 28 - cy * 18).toFixed(2));
  const baseEdge = active ? 0.34 : 0.24;
  const boost = active ? 0.26 : 0.12;
  return {
    gxPct,
    gyPct,
    rimAngleDeg,
    sheenAlpha: active ? 0.24 : 0.12,
    streakAlpha: active ? 0.16 : 0.09,
    rimAlpha: active ? 0.56 : 0.34,
    rimTop: Number(clamp(baseEdge - cy * boost, 0.1, 0.62).toFixed(3)),
    rimBottom: Number(clamp(baseEdge + cy * boost, 0.1, 0.62).toFixed(3)),
    rimLeft: Number(clamp(baseEdge - cx * boost, 0.1, 0.62).toFixed(3)),
    rimRight: Number(clamp(baseEdge + cx * boost, 0.1, 0.62).toFixed(3)),
  };
}

/**
 * Maps pointer position inside an element rect to clamped local percentage coordinates [0, 100].
 */
export function computeCardLocalSheen(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number }
): { xPct: number; yPct: number } {
  const width = rect.width > 0 ? rect.width : 1;
  const height = rect.height > 0 ? rect.height : 1;
  const xPct = clamp(((clientX - rect.left) / width) * 100, 0, 100);
  const yPct = clamp(((clientY - rect.top) / height) * 100, 0, 100);
  return {
    xPct: Number(xPct.toFixed(1)),
    yPct: Number(yPct.toFixed(1)),
  };
}



