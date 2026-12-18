// Multi-language messages shown by the Configuration screen button.

const fmt = (value) => (value === null ? '?' : value.toFixed(4));

export function checkTariffMessage(tariff, labels) {
  const out = {};
  for (const lang of ['en', 'fr', 'de', 'es']) {
    const head = {
      en: `${tariff.grdName}: ${labels[tariff.period].en} now`,
      fr: `${tariff.grdName} : ${labels[tariff.period].fr} actuellement`,
      de: `${tariff.grdName}: derzeit ${labels[tariff.period].de}`,
      es: `${tariff.grdName}: ahora ${labels[tariff.period].es}`,
    }[lang];
    out[lang] = `${head} (${fmt(tariff.rate)} EUR/kWh).`;
  }
  return out;
}
