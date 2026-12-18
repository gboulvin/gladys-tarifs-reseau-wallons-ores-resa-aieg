# Tarifs réseau wallons

Tarifas de red valonas (ORES, RESA, AIEG): franjas horarias y precios por operador de red (GRD), según las decisiones de la CWaPE.

## Instalación

1. En Gladys, abre **Integraciones** y luego la tienda de integraciones externas.
2. Busca **Tarifs réseau wallons** y pulsa **Instalar**.
3. Espera a que arranque el contenedor.

## Configuración

Elige tu operador de red (GRD: ORES, RESA o AIEG) y tus horas valle (hora de Bruselas, la franja puede cruzar la medianoche, p. ej. de 22 a 7). Las tarifas punta y valle (EUR/kWh) son opcionales: sustituyen a las incluidas en la integración, actualizadas en cada decisión de la CWaPE. Una tarifa desconocida nunca se publica como 0. El botón **Mostrar la tarifa actual** indica la franja en curso. Todo se calcula localmente a partir del reloj: sin peticiones de red.

## Usage

La integración crea un dispositivo, _Tarifa de red_, con la tarifa actual, un indicador de horas valle y las tarifas punta y valle. Gladys lo lee cada minuto. Añádelo a tus paneles y escenas.

## Escenas y paneles

- **Disparador** _Franja tarifaria cambiada_: se emite cuando la tarifa cambia entre punta y valle (filtro por la nueva franja; variables: period, grd, rate).
- **Acciones** _Leer la tarifa actual_ y _Actualizar la tarifa_ (salidas: grd, period, off_peak, rate).
- **Widget** _Tarifa de red_: tarifa actual, operador, franja y horas valle, con un botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunta en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abre un issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-tarifs-reseau-wallons-ores-resa-aieg/issues).
