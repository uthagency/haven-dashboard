import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceApplianceProgress,
  computeCardLocalSheen,
  computeDimOpacity,
  computeSpecularSheenParams,
  computeSpeedSample,
  degreesToCompass,
  describeSvgArc,
  dialValueToAngle,
  extractReverseGeocodePlaceName,
  findNearbyScandiCityName,
  formatAccuracyMeters,
  formatCoordPair,
  formatMusicTime,
  formatRecClock,
  formatRelativeUpdateAge,
  formatSpeedValue,
  formatWindSpeed,
  getLocationNotificationContent,
  getLocationPermissionInfo,
  getLocationSetupSteps,
  getThermostatStatus,
  pointerOffsetToDialValue,
  polarToCartesian,
  resolvePrevTrack,
  ROOM_CONFIGS,
  wmoCodeToCondition,
} from './havenLogic';

test('dialValueToAngle maps min/mid/max to -135/0/+135 degrees', () => {
  assert.equal(dialValueToAngle(16, 16, 30), -135);
  assert.equal(dialValueToAngle(23, 16, 30), 0);
  assert.equal(dialValueToAngle(30, 16, 30), 135);
  assert.equal(dialValueToAngle(150, 50, 250), 0);
});

test('pointerOffsetToDialValue computes exact values from pointer coordinates', () => {
  // Directly top (0, -100) -> 0 deg -> midpoint 23
  assert.equal(pointerOffsetToDialValue(0, -100, 16, 30), 23);
  // Bottom-left (-100, 100) -> -135 deg -> min 16
  assert.equal(pointerOffsetToDialValue(-100, 100, 16, 30), 16);
  // Bottom-right (100, 100) -> +135 deg -> max 30
  assert.equal(pointerOffsetToDialValue(100, 100, 16, 30), 30);
  // Kitchen oven midpoint
  assert.equal(pointerOffsetToDialValue(0, -100, 50, 250), 150);
});

test('polarToCartesian and describeSvgArc place 0 deg at top', () => {
  const top = polarToCartesian(130, 130, 104, 0);
  assert.equal(Math.round(top.x), 130);
  assert.equal(Math.round(top.y), 26);

  const arc = describeSvgArc(130, 130, 104, -135, 135);
  assert.ok(arc.startsWith('M '));
  assert.ok(arc.includes(' A 104 104 0 1 1 '));
});

test('computeDimOpacity follows (100 - brightness)/100 * 0.28 and 0.32 when off', () => {
  assert.equal(computeDimOpacity(100, true), 0);
  assert.ok(Math.abs(computeDimOpacity(50, true) - 0.14) < 1e-6);
  assert.equal(computeDimOpacity(72, false), 0.32);
});

test('getThermostatStatus handles heating, cooling, preheating, and off', () => {
  assert.deepEqual(getThermostatStatus(false, 22, ROOM_CONFIGS.living), {
    label: 'Off',
    tone: 'off',
  });
  assert.deepEqual(getThermostatStatus(true, 22, ROOM_CONFIGS.living), {
    label: 'Heating',
    tone: 'heating',
  });
  assert.deepEqual(getThermostatStatus(true, 18, ROOM_CONFIGS.living), {
    label: 'Cooling',
    tone: 'cooling',
  });
  assert.deepEqual(getThermostatStatus(true, 180, ROOM_CONFIGS.kitchen), {
    label: 'Preheating',
    tone: 'heating',
  });
});

test('formatMusicTime and formatRecClock format timestamps cleanly', () => {
  assert.equal(formatMusicTime(72), '1:12');
  assert.equal(formatMusicTime(204), '3:24');
  assert.equal(formatRecClock(new Date(2026, 0, 1, 9, 41, 7)), '09:41:07');
});

test('resolvePrevTrack restarts track when > 5s in, else steps back', () => {
  assert.deepEqual(resolvePrevTrack(1, 12, 3), {
    nextIndex: 1,
    nextElapsed: 0,
    restarted: true,
  });
  assert.deepEqual(resolvePrevTrack(0, 3, 3), {
    nextIndex: 2,
    nextElapsed: 0,
    restarted: false,
  });
});

test('advanceApplianceProgress increments by 2% and docks at 100%', () => {
  assert.deepEqual(advanceApplianceProgress(96, 2), { progress: 98, completed: false });
  assert.deepEqual(advanceApplianceProgress(98, 2), { progress: 0, completed: true });
});

test('Scandinavian weather helpers map WMO codes, wind directions, and wind speed', () => {
  assert.deepEqual(wmoCodeToCondition(0), { condition: 'Crisp & clear', icon: 'clear' });
  assert.deepEqual(wmoCodeToCondition(73), { condition: 'Light snow', icon: 'snow' });
  assert.equal(degreesToCompass(245), 'SW');
  assert.equal(degreesToCompass(0), 'N');
  assert.equal(degreesToCompass(355), 'N');
  assert.equal(degreesToCompass(270), 'W');
  assert.equal(formatWindSpeed(12.4, 'WSW'), '12 km/h WSW');
});

test('Internet speed helpers format Mbps/Gbps and compute bounded samples', () => {
  assert.deepEqual(formatSpeedValue(482), { value: '482', unit: 'Mbps' });
  assert.deepEqual(formatSpeedValue(1250), { value: '1.3', unit: 'Gbps' });
  const sample = computeSpeedSample(11.4, null, 2);
  assert.equal(sample.pingMs, 11);
  assert.ok(sample.downloadMbps >= 468 && sample.downloadMbps <= 520);
  assert.equal(sample.uploadMbps, Math.round(sample.downloadMbps * 0.31));
  assert.equal(sample.connectionLabel, 'Fiber');
});

test('Location helpers format coordinates, accuracy, and permission badges', () => {
  assert.equal(formatCoordPair(59.3293, 18.0686), '59.3293° N, 18.0686° E');
  assert.equal(formatCoordPair(-33.8688, -122.4194), '33.8688° S, 122.4194° W');
  assert.equal(formatAccuracyMeters(14.7), '±15 m');
  assert.equal(formatAccuracyMeters(null), 'GPS');
  assert.deepEqual(getLocationPermissionInfo('prompt', false, false), {
    statusLabel: 'Permission needed',
    tone: 'prompt',
  });
  assert.deepEqual(getLocationPermissionInfo('granted', true, true), {
    statusLabel: 'Live tracking',
    tone: 'live',
  });
  assert.deepEqual(getLocationPermissionInfo('denied', false, false), {
    statusLabel: 'Access denied',
    tone: 'denied',
  });
  assert.equal(findNearbyScandiCityName(59.3293, 18.0686), 'Stockholm');
  assert.equal(findNearbyScandiCityName(37.7749, -122.4194), null);
  assert.equal(
    extractReverseGeocodePlaceName({
      features: [{ properties: { city: 'Stockholm', locality: 'Klara', country: 'Sverige' } }],
    }),
    'Stockholm'
  );
  assert.equal(extractReverseGeocodePlaceName({ features: [] }), null);
});

test('Location notification and setup helpers compute relative age, banner visibility, and setup steps', () => {
  assert.equal(formatRelativeUpdateAge(1000, 2500), 'Just now');
  assert.equal(formatRelativeUpdateAge(1000, 16000), '15s ago');
  assert.equal(formatRelativeUpdateAge(1000, 125000), '2m ago');

  const promptBanner = getLocationNotificationContent('prompt', false);
  assert.equal(promptBanner.visible, true);
  assert.equal(promptBanner.primaryLabel, 'Allow access');

  const deniedBanner = getLocationNotificationContent('denied', false);
  assert.equal(deniedBanner.visible, true);
  assert.equal(deniedBanner.tone, 'denied');
  assert.equal(deniedBanner.setupLabel, 'Setup guide');

  assert.equal(getLocationNotificationContent('granted', false).visible, false);
  assert.equal(getLocationNotificationContent('prompt', true).visible, false);

  const stepsPrompt = getLocationSetupSteps('prompt', false, false);
  assert.deepEqual(
    stepsPrompt.map((s) => s.status),
    ['done', 'current', 'pending']
  );

  const stepsLive = getLocationSetupSteps('granted', true, true);
  assert.deepEqual(
    stepsLive.map((s) => s.status),
    ['done', 'done', 'done']
  );

  const stepsDenied = getLocationSetupSteps('denied', false, false);
  assert.deepEqual(
    stepsDenied.map((s) => s.status),
    ['done', 'error', 'pending']
  );
});

test('Specular reflection helpers compute bounded sheen coordinates, angle, and local card spot', () => {
  const idle = computeSpecularSheenParams(0, 0, false);
  assert.equal(idle.gxPct, 50);
  assert.equal(idle.gyPct, 50);
  assert.equal(idle.rimAngleDeg, 132);
  assert.equal(idle.sheenAlpha, 0.12);
  assert.equal(idle.rimTop, 0.24);

  const corner = computeSpecularSheenParams(1.5, -1.5, true);
  assert.equal(corner.gxPct, 92);
  assert.equal(corner.gyPct, 8);
  assert.equal(corner.rimAngleDeg, 178);
  assert.equal(corner.sheenAlpha, 0.24);
  assert.equal(corner.rimAlpha, 0.56);
  assert.ok(corner.rimTop > corner.rimBottom);
  assert.ok(corner.rimRight > corner.rimLeft);

  assert.deepEqual(
    computeCardLocalSheen(150, 75, { left: 100, top: 50, width: 200, height: 100 }),
    { xPct: 25, yPct: 25 }
  );
  assert.deepEqual(
    computeCardLocalSheen(400, 10, { left: 100, top: 50, width: 200, height: 100 }),
    { xPct: 100, yPct: 0 }
  );
});
