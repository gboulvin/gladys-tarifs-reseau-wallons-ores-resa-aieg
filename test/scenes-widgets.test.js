import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { WIDGETS, refreshWidgets } from '../src/widgets.js';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { resetPeriods } from '../src/devices/gridTariff.js';
import { checkTariffMessage } from '../src/messages.js';
import { PERIOD_LABELS, currentTariff } from '../src/tariffs.js';
import { normalizeConfig } from '../src/config.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig({ day_rate: 0.12, night_rate: 0.07 });
const outputKeys = (key) =>
  manifest.scene_actions.find((a) => a.key === key).outputs.map((o) => o.key);

test('scene actions return only declared outputs', async () => {
  resetPeriods();
  const gladys = createFakeGladys();
  for (const key of Object.keys(SCENE_ACTIONS)) {
    const out = await SCENE_ACTIONS[key](gladys, { fields: {}, config });
    for (const k of Object.keys(out)) assert.ok(outputKeys(key).includes(k), `${key}.${k}`);
    assert.equal(typeof out.off_peak, 'boolean');
    assert.equal(typeof out.rate, 'number');
  }
});

test('an unknown rate is left out of the outputs', async () => {
  const out = await SCENE_ACTIONS.get_current_tariff(createFakeGladys(), {
    fields: {},
    config: normalizeConfig(),
  });
  assert.equal('rate' in out, false);
});

test('the widget content is valid and references a published feature', async () => {
  const gladys = createFakeGladys();
  const content = await WIDGETS.tariff_status.get(gladys, { settings: {}, language: 'en', config });
  assert.deepEqual(validateWidgetContent(content), []);
  const ids = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  for (const c of content.components.filter((c) => c.device_feature))
    assert.ok(ids.has(c.device_feature));
});

test('the widget without a known rate is valid too', async () => {
  const content = await WIDGETS.tariff_status.get(createFakeGladys(), {
    config: normalizeConfig(),
  });
  assert.deepEqual(validateWidgetContent(content), []);
});

test('the refresh button publishes the states; unknown actions throw', async () => {
  resetPeriods();
  const gladys = createFakeGladys();
  const toast = await WIDGETS.tariff_status.action(gladys, { actionKey: 'refresh', config });
  assert.ok(toast.en && toast.fr && toast.de && toast.es);
  assert.ok(gladys.fake.states.length > 0);
  await assert.rejects(WIDGETS.tariff_status.action(gladys, { actionKey: 'nope', config }));
});

test('refreshWidgets nudges every widget', () => {
  assert.doesNotThrow(() => refreshWidgets(createFakeGladys()));
});

test('the configuration button message is in four languages', () => {
  const msg = checkTariffMessage(currentTariff(config), PERIOD_LABELS);
  for (const lang of ['en', 'fr', 'de', 'es']) assert.match(msg[lang], /EUR\/kWh/);
});
