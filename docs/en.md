# Tarifs réseau wallons

Walloon grid tariffs (ORES, RESA, AIEG): peak and off-peak periods and rates per network operator (GRD), following the CWaPE decisions.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Tarifs réseau wallons** and click **Install**.
3. Wait for the container to start.

## Configuration

Choose your network operator (GRD: ORES, RESA or AIEG) and your off-peak hours (Brussels time, the window may span midnight, e.g. 22 to 7). The peak and off-peak rates (EUR/kWh) are optional: they override the rates bundled with the integration, which are updated at each CWaPE decision. A rate that is unknown is never published as 0. The **Show the current tariff** button displays the current period. Everything is computed locally from the clock: no network request.

## Usage

The integration creates one device, _Grid tariff_, with the current rate, an off-peak indicator and the peak and off-peak rates. Gladys reads it every minute. Add it to your dashboards and scenes.

## Scenes and dashboards

- **Trigger** _Tariff period changed_: fired when the tariff switches between peak and off-peak (filter on the new period; variables: period, grd, rate).
- **Actions** _Get the current tariff_ and _Refresh the tariff_ (outputs: grd, period, off_peak, rate).
- **Widget** _Grid tariff_: current rate, operator, period and off-peak hours, with a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-tarifs-reseau-wallons-ores-resa-aieg/issues).
