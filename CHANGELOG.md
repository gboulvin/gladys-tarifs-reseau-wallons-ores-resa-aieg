# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-19

### Added

- First version of the Tarifs réseau wallons integration: grid tariff device per Walloon DSO (ORES, RESA, AIEG) with the current peak/off-peak period and rates, computed locally.
- `tariff_period_changed` scene trigger, `get_current_tariff` and `refresh_tariff` scene actions, and the `tariff_status` dashboard widget.
- English, French, German and Spanish manifest texts and documentation, and a dedicated cover image.

### Changed

- The SDK `@gladysassistant/integration-sdk` is at its latest version (0.16.1).

### Removed

- The template demo devices, weather provider and demo scene entries.

[Unreleased]: https://github.com/gboulvin/gladys-tarifs-reseau-wallons-ores-resa-aieg/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-tarifs-reseau-wallons-ores-resa-aieg/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-tarifs-reseau-wallons-ores-resa-aieg/releases/tag/v1.1.0
