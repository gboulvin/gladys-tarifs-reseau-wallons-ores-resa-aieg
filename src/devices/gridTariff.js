// -----------------------------------------------------------------------------
// Device: the grid tariff of one Walloon DSO (GRD), with the current time slot.
// It is polled every minute (the slot changes on the hour) and fires the
// `tariff_period_changed` scene trigger on every slot change.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { GRDS, currentTariff } from '../tariffs.js';

const DEVICE_TYPE = 'grid-tariff';
const logger = createLogger({ name: DEVICE_TYPE });

export const PERIOD_CHANGED_TRIGGER = 'tariff_period_changed';

const FEATURE = {
  CURRENT_RATE: 'current_rate',
  OFF_PEAK: 'off_peak',
  DAY_RATE: 'day_rate',
  NIGHT_RATE: 'night_rate',
};

// Period seen by the previous poll, per device: the first read only records it.
const lastPeriods = new Map();

// The platform id is the GRD code: stable, unique, never a label.
const idsFor = (gladys, grd) => gladys.externalIds(DEVICE_TYPE, grd.toLowerCase());

const rateFeature = (ids, key, name) => ({
  name,
  external_id: ids.feature(key),
  category: DEVICE_FEATURE_CATEGORIES.CURRENCY,
  type: DEVICE_FEATURE_TYPES.CURRENCY.DECIMAL,
  unit: DEVICE_FEATURE_UNITS.EURO,
  min: 0,
  max: 10,
  read_only: true,
  has_feedback: false,
  keep_history: true,
});

export const gridTariff = {
  key: DEVICE_TYPE,
  sceneTriggers: [PERIOD_CHANGED_TRIGGER],

  /** External ids of every device this blueprint can publish (one per GRD). */
  allDeviceExternalIds(gladys) {
    return Object.keys(GRDS).map((grd) => idsFor(gladys, grd).device);
  },

  deviceExternalId(gladys, config) {
    return idsFor(gladys, config.grd).device;
  },

  featureExternalId(gladys, config, key) {
    return idsFor(gladys, config.grd).feature(key);
  },

  buildDevice(gladys, config) {
    const ids = idsFor(gladys, config.grd);
    return {
      name: `Grid tariff ${GRDS[config.grd]}`,
      external_id: ids.device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        rateFeature(ids, FEATURE.CURRENT_RATE, 'Current rate (EUR/kWh)'),
        {
          name: 'Off-peak period',
          external_id: ids.feature(FEATURE.OFF_PEAK),
          category: DEVICE_FEATURE_CATEGORIES.SWITCH,
          type: DEVICE_FEATURE_TYPES.SWITCH.BINARY,
          min: 0,
          max: 1,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
        rateFeature(ids, FEATURE.DAY_RATE, 'Peak rate (EUR/kWh)'),
        rateFeature(ids, FEATURE.NIGHT_RATE, 'Off-peak rate (EUR/kWh)'),
      ],
    };
  },

  /**
   * Compute the tariff now, publish the states and fire the trigger on a slot
   * change. Resolves the tariff. Rates that are unknown are simply not
   * published: a feature never receives a made-up 0.
   */
  async refresh(gladys, config, date = new Date()) {
    const tariff = currentTariff(config, date);
    const ids = idsFor(gladys, config.grd);
    const states = [
      { device_feature_external_id: ids.feature(FEATURE.OFF_PEAK), state: tariff.offPeak ? 1 : 0 },
    ];
    for (const [key, value] of [
      [FEATURE.CURRENT_RATE, tariff.rate],
      [FEATURE.DAY_RATE, tariff.dayRate],
      [FEATURE.NIGHT_RATE, tariff.nightRate],
    ]) {
      if (value !== null)
        states.push({ device_feature_external_id: ids.feature(key), state: value });
    }
    await gladys.publishStates(states);

    const previous = lastPeriods.get(ids.device);
    lastPeriods.set(ids.device, tariff.period);
    if (previous !== undefined && previous !== tariff.period) {
      logger.info(`Tariff period ${previous} -> ${tariff.period}`);
      // `data` keeps only keys declared in the trigger's fields/variables;
      // a null rate is left out rather than sent as 0.
      const data = { grd: tariff.grd, period: tariff.period };
      if (tariff.rate !== null) data.rate = tariff.rate;
      await gladys.publishSceneEvent(PERIOD_CHANGED_TRIGGER, data);
    }
    return tariff;
  },

  async onPoll(gladys, config) {
    await gridTariff.refresh(gladys, config);
  },
};

/** Forget the recorded slots (tests). */
export function resetPeriods() {
  lastPeriods.clear();
}
