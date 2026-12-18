// Dashboard widget: the current tariff of the chosen DSO at a glance.

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { gridTariff } from './devices/gridTariff.js';
import { PERIODS, PERIOD_LABELS, currentTariff } from './tariffs.js';

const logger = createLogger({ name: 'widgets' });

export const TARIFF_STATUS_WIDGET = 'tariff_status';
const ACTIONS = { REFRESH: 'refresh' };

export const WIDGETS = {
  [TARIFF_STATUS_WIDGET]: {
    async get(gladys, { config }) {
      const tariff = currentTariff(config);
      const components = [];
      // Live tile: follows the published state; only when a rate is known.
      if (tariff.rate !== null) {
        components.push({
          type: 'value',
          label: {
            en: 'Current rate',
            fr: 'Tarif actuel',
            de: 'Aktueller Tarif',
            es: 'Tarifa actual',
          },
          icon: 'zap',
          device_feature: gridTariff.featureExternalId(gladys, config, 'current_rate'),
        });
      }
      components.push({
        type: 'status',
        items: [
          {
            label: {
              en: 'Network operator',
              fr: 'Gestionnaire de réseau',
              de: 'Netzbetreiber',
              es: 'Operador de red',
            },
            icon: 'map-pin',
            value: tariff.grdName,
            color: WIDGET_COLORS.NEUTRAL,
          },
          {
            label: { en: 'Period', fr: 'Plage', de: 'Zeitraum', es: 'Franja' },
            icon: 'clock',
            value: PERIOD_LABELS[tariff.period],
            color:
              tariff.period === PERIODS.OFF_PEAK ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.WARNING,
          },
          {
            label: {
              en: 'Off-peak hours',
              fr: 'Heures creuses',
              de: 'Niedertarif-Zeiten',
              es: 'Horas valle',
            },
            icon: 'moon',
            value: tariff.window,
            color: WIDGET_COLORS.NEUTRAL,
          },
        ],
      });
      components.push({
        type: 'button',
        label: { en: 'Refresh', fr: 'Rafraîchir', de: 'Aktualisieren', es: 'Actualizar' },
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: ACTIONS.REFRESH },
      });
      // The slot changes on the hour: a short TTL keeps the status rows fresh.
      return { ttl_seconds: 60, components };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${TARIFF_STATUS_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        await gridTariff.refresh(gladys, config);
        return {
          en: 'Tariff refreshed.',
          fr: 'Tarif rafraîchi.',
          de: 'Tarif aktualisiert.',
          es: 'Tarifa actualizada.',
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull the widgets now (config changed, reconnection). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
