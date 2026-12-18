// Scene actions, declared in the manifest `scene_actions` and registered by
// index.js. They never fire a scene event themselves (it would loop).

import { createLogger } from '@gladysassistant/integration-sdk';
import { gridTariff } from './devices/gridTariff.js';
import { currentTariff } from './tariffs.js';

const logger = createLogger({ name: 'scenes' });

const outputsOf = (tariff) => {
  const outputs = { grd: tariff.grd, period: tariff.period, off_peak: tariff.offPeak };
  // An unknown rate is left out: the core drops undeclared/absent keys.
  if (tariff.rate !== null) outputs.rate = tariff.rate;
  return outputs;
};

export const SCENE_ACTIONS = {
  // Read the tariff now, without touching the devices.
  async get_current_tariff(gladys, { config }) {
    logger.info('Scene action get_current_tariff');
    return outputsOf(currentTariff(config));
  },

  // Recompute and publish the device states right now.
  async refresh_tariff(gladys, { config }) {
    logger.info('Scene action refresh_tariff');
    return outputsOf(await gridTariff.refresh(gladys, config));
  },
};
