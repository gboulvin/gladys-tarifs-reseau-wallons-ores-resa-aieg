import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';
import { currentTariff, periodAt, ratesFor, PERIODS } from '../src/tariffs.js';

// 2026-01-15 is in winter (UTC+1): 21:30 UTC = 22:30 in Brussels.
const at = (iso) => new Date(iso);

test('normalizeConfig returns the defaults and validates its inputs', () => {
  const config = normalizeConfig();
  assert.equal(config.grd, DEFAULT_CONFIG.grd);
  assert.equal(config.offpeak_start, 22);
  assert.equal(config.day_rate, null);
  const custom = normalizeConfig({
    grd: 'RESA',
    offpeak_start: '23',
    day_rate: '0.2',
    night_rate: '',
  });
  assert.equal(custom.grd, 'RESA');
  assert.equal(custom.offpeak_start, 23);
  assert.equal(custom.day_rate, 0.2);
  assert.equal(custom.night_rate, null);
  assert.equal(normalizeConfig({ grd: 'XXX', offpeak_end: 99 }).grd, 'ORES');
  assert.equal(normalizeConfig({ offpeak_end: 99 }).offpeak_end, 7);
});

test('the off-peak window wraps around midnight, in Brussels time', () => {
  const config = normalizeConfig();
  assert.equal(periodAt(at('2026-01-15T21:30:00Z'), config), PERIODS.OFF_PEAK); // 22:30
  assert.equal(periodAt(at('2026-01-15T05:59:00Z'), config), PERIODS.OFF_PEAK); // 06:59
  assert.equal(periodAt(at('2026-01-15T06:00:00Z'), config), PERIODS.PEAK); // 07:00
  assert.equal(periodAt(at('2026-01-15T12:00:00Z'), config), PERIODS.PEAK);
  // Summer time (UTC+2): 20:30 UTC = 22:30.
  assert.equal(periodAt(at('2026-07-15T20:30:00Z'), config), PERIODS.OFF_PEAK);
  assert.equal(periodAt(at('2026-07-15T19:30:00Z'), config), PERIODS.PEAK);
});

test('a same-day window and an empty window work', () => {
  const day = normalizeConfig({ offpeak_start: 12, offpeak_end: 14 });
  assert.equal(periodAt(at('2026-01-15T12:30:00Z'), day), PERIODS.OFF_PEAK); // 13:30
  assert.equal(periodAt(at('2026-01-15T14:30:00Z'), day), PERIODS.PEAK);
  const none = normalizeConfig({ offpeak_start: 5, offpeak_end: 5 });
  assert.equal(periodAt(at('2026-01-15T04:30:00Z'), none), PERIODS.PEAK);
});

test('rates come from the user override, never invented', () => {
  assert.deepEqual(ratesFor(normalizeConfig()), { day: null, night: null });
  const config = normalizeConfig({ day_rate: 0.12, night_rate: 0.07 });
  assert.equal(currentTariff(config, at('2026-01-15T12:00:00Z')).rate, 0.12);
  assert.equal(currentTariff(config, at('2026-01-15T22:00:00Z')).rate, 0.07);
  assert.equal(currentTariff(normalizeConfig(), at('2026-01-15T12:00:00Z')).rate, null);
});
