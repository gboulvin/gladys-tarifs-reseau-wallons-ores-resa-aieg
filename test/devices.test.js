import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices, isTariffDevice } from '../src/devices/index.js';
import { gridTariff, resetPeriods, PERIOD_CHANGED_TRIGGER } from '../src/devices/gridTariff.js';
import { normalizeConfig } from '../src/config.js';

const config = normalizeConfig({ day_rate: 0.12, night_rate: 0.07 });

test('every feature carries the columns Gladys needs', () => {
  const gladys = createFakeGladys();
  for (const device of buildDiscoveredDevices(gladys, config)) {
    for (const f of device.features) {
      for (const key of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
        assert.notEqual(f[key], undefined, `${f.external_id}.${key}`);
      }
    }
  }
});

test('Gladys accepts the discovery payload', async () => {
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  assert.equal(gladys.fake.discoveredDevices.length, 1);
});

test('the device id follows the GRD and routes polls', () => {
  const gladys = createFakeGladys();
  const ores = buildDiscoveredDevices(gladys, config)[0].external_id;
  const resa = buildDiscoveredDevices(gladys, normalizeConfig({ grd: 'RESA' }))[0].external_id;
  assert.notEqual(ores, resa);
  assert.ok(isTariffDevice(gladys, { external_id: resa }));
  assert.ok(!isTariffDevice(gladys, { external_id: 'other' }));
});

test('refresh publishes states, and only known rates', async () => {
  resetPeriods();
  const gladys = createFakeGladys();
  await gridTariff.refresh(gladys, config, new Date('2026-01-15T12:00:00Z'));
  assert.equal(gladys.fake.states.length, 4);
  resetPeriods();
  const bare = createFakeGladys();
  await gridTariff.refresh(bare, normalizeConfig(), new Date('2026-01-15T12:00:00Z'));
  assert.equal(bare.fake.states.length, 1, 'only the off-peak flag');
});

test('the trigger fires on a period change only, not on the first read', async () => {
  resetPeriods();
  const gladys = createFakeGladys();
  await gridTariff.refresh(gladys, config, new Date('2026-01-15T12:00:00Z'));
  await gridTariff.refresh(gladys, config, new Date('2026-01-15T12:01:00Z'));
  assert.equal(gladys.fake.sceneEvents.length, 0);
  await gridTariff.refresh(gladys, config, new Date('2026-01-15T21:00:00Z'));
  assert.equal(gladys.fake.sceneEvents.length, 1);
  const [event] = gladys.fake.sceneEvents;
  assert.equal(event.key, PERIOD_CHANGED_TRIGGER);
  assert.deepEqual(event.data, { grd: 'ORES', period: 'off_peak', rate: 0.07 });
});
