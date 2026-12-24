# Finwatch

Finwatch ist eine mobile Aktien-Watchlist-App mit Kursübersicht, Börsennews und konfigurierbaren Kursalerts.

## Funktionen

- Watchlist für bis zu 20 deutsche und US-Aktien
- Aktuelle Kurse über Yahoo Finance
- Separate News-Ansicht über Google News mit Weiterleitung zum Publisher
- Individuelle Prozent-Schwelle pro Aktie
- Neuer Startkurs nach jedem erreichten Gewinn- oder Verlustziel
- `*` für erreichte Gewinnziele und `'` für Unterschreitungen, abwechselnd in einer Reihe
- Lokale Benachrichtigungen bei Kursalerts
- Watchlist dauerhaft auf dem Gerät gespeichert

Ein Tipp auf den Aktiennamen öffnet die gefilterten News. Ein langer Druck auf eine Watchlist-Zeile entfernt die Aktie.

## Technik

- Expo
- React Native
- TypeScript

## Start

```bash
npm install
npm start
```

Anschließend kann die App mit Expo Go auf einem Smartphone geöffnet werden.

## Prüfungen

```bash
npm test
npm run typecheck
```

## Hinweise

Kursalerts werden bei der Kursaktualisierung als lokale Benachrichtigung ausgegeben. Für echte Push-Nachrichten bei geschlossener App wird ein Backend mit Push-Dienst benötigt. Die Nutzung der öffentlich zugänglichen Yahoo-Finance- und Google-News-Endpunkte kann durch deren Nutzungsbedingungen und Ratelimits eingeschränkt sein.
