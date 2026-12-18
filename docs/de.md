# Tarifs réseau wallons

Wallonische Netztarife (ORES, RESA, AIEG): Hoch- und Niedertarifzeiten und Preise je Netzbetreiber (VNB) gemäß den CWaPE-Beschlüssen.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Tarifs réseau wallons** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist.

## Konfiguration

Wählen Sie Ihren Netzbetreiber (VNB: ORES, RESA oder AIEG) und Ihre Niedertarifzeiten (Brüsseler Zeit, das Fenster darf Mitternacht überschreiten, z. B. 22 bis 7). Die Preise für Hoch- und Niedertarif (EUR/kWh) sind optional: Sie ersetzen die mitgelieferten Preise, die bei jedem CWaPE-Beschluss aktualisiert werden. Ein unbekannter Preis wird nie als 0 veröffentlicht. Die Schaltfläche **Aktuellen Tarif anzeigen** zeigt den aktuellen Zeitraum. Alles wird lokal aus der Uhrzeit berechnet: keine Netzwerkanfrage.

## Usage

Die Integration legt ein Gerät an, _Netztarif_, mit dem aktuellen Preis, einer Niedertarif-Anzeige und den Hoch- und Niedertarifpreisen. Gladys liest es jede Minute. Fügen Sie es Dashboards und Szenen hinzu.

## Szenen und Dashboards

- **Auslöser** _Tarifzeit gewechselt_: wird beim Wechsel zwischen Hoch- und Niedertarif ausgelöst (Filter auf den neuen Zeitraum; Variablen: period, grd, rate).
- **Aktionen** _Aktuellen Tarif lesen_ und _Tarif aktualisieren_ (Ausgaben: grd, period, off_peak, rate).
- **Widget** _Netztarif_: aktueller Preis, Netzbetreiber, Zeitraum und Niedertarif-Zeiten, mit Aktualisierungsschaltfläche.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-tarifs-reseau-wallons-ores-resa-aieg/issues).
