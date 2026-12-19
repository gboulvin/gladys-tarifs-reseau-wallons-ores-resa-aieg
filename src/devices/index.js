// Device registry: the integration has one device type, the grid tariff of
// the DSO (GRD) chosen in the configuration.

import { gridTariff } from './gridTariff.js';

export const DEVICE_BLUEPRINTS = [gridTariff];

// Every scene trigger key the devices fire: each one must be declared in the
// manifest `scene_triggers` field, or the core answers 404 (see the tests).
export const SCENE_TRIGGER_KEYS = DEVICE_BLUEPRINTS.flatMap((bp) => bp.sceneTriggers ?? []);

export function buildDiscoveredDevices(gladys, config) {
  return DEVICE_BLUEPRINTS.map((bp) => bp.buildDevice(gladys, config));
}

/** Whether Gladys' polled device is one this integration published. */
export function isTariffDevice(gladys, device) {
  return gridTariff.allDeviceExternalIds(gladys).includes(device.external_id);
}
