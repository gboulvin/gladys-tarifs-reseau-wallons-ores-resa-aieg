# Tarifs réseau wallons

Tarifs réseau wallons (ORES, RESA, AIEG) : plages horaires et tarifs par gestionnaire de réseau (GRD), selon les décisions de la CWaPE.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le magasin d'intégrations externes.
2. Cherchez **Tarifs réseau wallons** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur.

## Configuration

Choisissez votre gestionnaire de réseau (GRD : ORES, RESA ou AIEG) et vos heures creuses (heure de Bruxelles, la plage peut passer minuit, ex. de 22 à 7). Les tarifs heures pleines et creuses (EUR/kWh) sont facultatifs : ils remplacent ceux fournis avec l'intégration, mis à jour à chaque décision de la CWaPE. Un tarif inconnu n'est jamais publié comme 0. Le bouton **Afficher le tarif actuel** indique la plage en cours. Tout est calculé localement à partir de l'horloge : aucune requête réseau.

## Usage

L'intégration crée un appareil, _Tarif réseau_, avec le tarif actuel, un indicateur d'heures creuses et les tarifs pleines et creuses. Gladys le lit chaque minute. Ajoutez-le à vos tableaux de bord et scènes.

## Scènes et tableaux de bord

- **Déclencheur** _Plage tarifaire changée_ : émis quand le tarif passe des heures pleines aux creuses ou l'inverse (filtre sur la nouvelle plage ; variables : period, grd, rate).
- **Actions** _Lire le tarif actuel_ et _Rafraîchir le tarif_ (sorties : grd, period, off_peak, rate).
- **Widget** _Tarif réseau_ : tarif actuel, gestionnaire, plage et heures creuses, avec un bouton de rafraîchissement.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-tarifs-reseau-wallons-ores-resa-aieg/issues).
