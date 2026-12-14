import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceApplianceProgress,
  computeDimOpacity,
  describeSvgArc,
  dialValueToAngle,
  formatMusicTime,
  formatRecClock,
  getThermostatStatus,
  pointerOffsetToDialValue,
  polarToCartesian,
  resolvePrevTrack,
  ROOM_CONFIGS,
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
