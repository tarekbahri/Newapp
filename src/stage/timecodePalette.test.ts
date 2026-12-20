import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CUE_PALETTE_CATEGORIES,
  CUE_PALETTE_ITEMS,
  buildCueFromPaletteItem,
  computeOverlayAnchorPosition,
  durationUnitToSec,
  getCueEnvelopeSvgPaths,
  getPaletteItemsByCategory,
  inferCueEnvelope,
  secToDurationUnit,
  snapDroppedTimeSec,
} from './timecodePalette';
import type { StageTimecodeTrack } from '../utils/timecodeEngine';

test('cue palette covers all 6 required categories with unique IDs', () => {
  const expected = ['laser_beams', 'waves', 'kaleidoscope', 'strobe', 'blinders', 'color_sweeps'];
  assert.deepEqual(
    CUE_PALETTE_CATEGORIES.map((c) => c.id),
    expected
  );
  const ids = new Set<string>();
  for (const cat of expected) {
    const items = getPaletteItemsByCategory(cat as (typeof CUE_PALETTE_CATEGORIES)[number]['id']);
    assert.ok(items.length >= 3, `Expected >= 3 items in ${cat}, got ${items.length}`);
    for (const item of items) {
      assert.equal(ids.has(item.id), false, `Duplicate palette item id: ${item.id}`);
      ids.add(item.id);
    }
  }
});

test('buildCueFromPaletteItem snaps time and adapts laser/light payload to target track', () => {
  const laserTrack: StageTimecodeTrack = {
    key: 'block-l1',
    trackId: 'lasers',
    blockId: 'l1',
    label: 'Clubmax 24 #1',
    shortLabel: 'LSR #1',
    accent: '#22d3ee',
    fxCategory: 'laser',
  };
  const lightTrack: StageTimecodeTrack = {
    key: 'block-b1',
    trackId: 'lighting',
    blockId: 'b1',
    label: 'Blinder #1',
    shortLabel: 'BLD #1',
    accent: '#fb923c',
    fxCategory: 'light',
  };

  const laserStrobe = CUE_PALETTE_ITEMS.find((i) => i.id === 'pal_laser_strobe')!;
  const cueL = buildCueFromPaletteItem(laserStrobe, laserTrack, 2.09, 120, 32, true, 'test-l');
  assert.equal(cueL.timeSec, 2);
  assert.equal(cueL.targetBlockId, 'l1');
  assert.equal(cueL.pieceFx?.laserPattern, 'strobe');
  assert.equal(inferCueEnvelope(cueL), 'strobe_gate');

  const cueLight = buildCueFromPaletteItem(laserStrobe, lightTrack, 4.1, 120, 32, true, 'test-b');
  assert.equal(cueLight.targetBlockId, 'b1');
  assert.equal(cueLight.pieceFx?.laserPattern, undefined);
  assert.equal(cueLight.pieceFx?.lightMode, 'strobe');
});

test('snapDroppedTimeSec clamps to show bounds and respects snapEnabled toggle', () => {
  assert.equal(snapDroppedTimeSec(31.5, 120, 32, true, 2), 30);
  assert.equal(snapDroppedTimeSec(-1, 120, 32, true, 2), 0);
  assert.equal(snapDroppedTimeSec(1.37, 120, 32, false, 2), 1.35);
});

test('duration conversions accurately map sec, ms, and beats at given BPM', () => {
  assert.equal(secToDurationUnit(2.5, 120, 'ms'), 2500);
  assert.equal(durationUnitToSec(2500, 120, 'ms'), 2.5);
  assert.equal(secToDurationUnit(2, 120, 'beats'), 4);
  assert.equal(durationUnitToSec(4, 120, 'beats'), 2);
  assert.equal(secToDurationUnit(1.25, 128, 'sec'), 1.25);
});

test('getCueEnvelopeSvgPaths and computeOverlayAnchorPosition return safe geometry', () => {
  const paths = getCueEnvelopeSvgPaths('wave');
  assert.ok(paths.line.length > 10 && paths.fill.length > 10);

  // Near top edge: flips below cue block and stays inside viewport horizontally
  const posTop = computeOverlayAnchorPosition(
    { left: 2, top: 8, width: 60, height: 28 },
    390,
    844,
    148,
    68
  );
  assert.ok(posTop.left >= 10 && posTop.top >= 40);

  // Near right edge: clamps right
  const posRight = computeOverlayAnchorPosition(
    { left: 370, top: 400, width: 40, height: 28 },
    390,
    844,
    148,
    68
  );
  assert.ok(posRight.left <= 390 - 148 - 10);
});
