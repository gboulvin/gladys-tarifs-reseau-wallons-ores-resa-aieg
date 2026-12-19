// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema` and normalized here so the rest of the code never has to deal
// with `undefined` or numbers arriving as strings from a form.
// -----------------------------------------------------------------------------

// MUST stay consistent with the `default` values of the manifest.
export const DEFAULT_CONFIG = {
  grd: 'ORES', // 'ORES' | 'RESA' | 'AIEG'
  offpeak_start: 22, // local hour (Europe/Brussels) at which the off-peak period begins
  offpeak_end: 7, // local hour at which it ends
};

// Optional rate overrides (EUR/kWh) have no default: without them the bundled
// dataset (src/data/tariffs.json) is used, and without both no rate is published.
const optionalNumber = (value) => {
  if (value === undefined || value === null || value === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

const hour = (value, fallback) => {
  const number = Number(value ?? fallback);
  return Number.isInteger(number) && number >= 0 && number <= 23 ? number : fallback;
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    grd: ['ORES', 'RESA', 'AIEG'].includes(raw.grd) ? raw.grd : DEFAULT_CONFIG.grd,
    offpeak_start: hour(raw.offpeak_start, DEFAULT_CONFIG.offpeak_start),
    offpeak_end: hour(raw.offpeak_end, DEFAULT_CONFIG.offpeak_end),
    day_rate: optionalNumber(raw.day_rate),
    night_rate: optionalNumber(raw.night_rate),
  };
}
