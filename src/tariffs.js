// -----------------------------------------------------------------------------
// Tariff logic, entirely local: the time slot comes from the clock (Brussels
// time) and the rates from the dataset bundled with the integration, which is
// updated at each CWaPE decision, or from the rates the user typed in. No
// network call, so nothing can fail at poll time.
// -----------------------------------------------------------------------------

import { readFileSync } from 'node:fs';

export const GRDS = {
  ORES: 'ORES Assets',
  RESA: 'RESA',
  AIEG: 'AIEG',
};

export const PERIODS = { PEAK: 'peak', OFF_PEAK: 'off_peak' };

const dataset = JSON.parse(readFileSync(new URL('./data/tariffs.json', import.meta.url), 'utf8'));

const hourFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Brussels',
  hour: '2-digit',
  hourCycle: 'h23',
});

/** Local hour (0-23) in Belgium, whatever the container timezone is. */
export function brusselsHour(date) {
  return Number(hourFormat.format(date));
}

/** Period of the given instant: the off-peak window may wrap around midnight. */
export function periodAt(date, config) {
  const h = brusselsHour(date);
  const { offpeak_start: start, offpeak_end: end } = config;
  if (start === end) return PERIODS.PEAK;
  const offPeak = start < end ? h >= start && h < end : h >= start || h < end;
  return offPeak ? PERIODS.OFF_PEAK : PERIODS.PEAK;
}

/** Day and night rates (EUR/kWh): user override first, then the dataset, else null. */
export function ratesFor(config) {
  const bundled = dataset.grds[config.grd] ?? {};
  return {
    day: config.day_rate ?? bundled.day ?? null,
    night: config.night_rate ?? bundled.night ?? null,
  };
}

/** Everything the devices, scenes and widgets need about "now". */
export function currentTariff(config, date = new Date()) {
  const period = periodAt(date, config);
  const { day, night } = ratesFor(config);
  return {
    grd: config.grd,
    grdName: GRDS[config.grd],
    period,
    offPeak: period === PERIODS.OFF_PEAK,
    rate: period === PERIODS.OFF_PEAK ? night : day,
    dayRate: day,
    nightRate: night,
    window: `${String(config.offpeak_start).padStart(2, '0')}:00-${String(config.offpeak_end).padStart(2, '0')}:00`,
  };
}

export const PERIOD_LABELS = {
  [PERIODS.PEAK]: { en: 'Peak', fr: 'Heures pleines', de: 'Hochtarif', es: 'Horas punta' },
  [PERIODS.OFF_PEAK]: {
    en: 'Off-peak',
    fr: 'Heures creuses',
    de: 'Niedertarif',
    es: 'Horas valle',
  },
};
