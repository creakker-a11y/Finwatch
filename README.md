# Finwatch

Finwatch ist eine mobile und browseroptimierte Aktien-Watchlist-App mit Kursübersicht, Börsennews und konfigurierbaren Kursalerts.

## Funktionen

- Watchlist für bis zu 20 deutsche und US-Aktien
- Aktuelle Kurse über Yahoo Finance
- Separate News-Ansicht über Google News mit Weiterleitung zum Publisher
- Individuelle Prozent-Schwelle pro Aktie
- Neuer Startkurs nach jedem erreichten Gewinn- oder Verlustziel
- `*` für erreichte Gewinnziele und `'` für Unterschreitungen, abwechselnd in einer Reihe
- Lokale Benachrichtigungen bei Kursalerts
- Watchlist dauerhaft auf dem Gerät gespeichert
- Responsives Layout mit zweispaltiger News-Ansicht auf breiten Bildschirmen
- Installierbare PWA mit Manifest, Icons und Service Worker

Ein Tipp auf den Aktiennamen öffnet die gefilterten News. Ein langer Druck auf eine Watchlist-Zeile entfernt die Aktie. Im Browser steht zusätzlich ein Aktualisieren-Button zur Verfügung.

## Technik

- Expo
- React Native und React Native Web
- TypeScript
- Progressive Web App

## Start

```bash
npm install
npm start
```

Anschließend kann die App mit Expo Go auf einem Smartphone geöffnet werden.

## Browser und PWA

```bash
npm run web
npm run build:web
```

Der Web-Export wird in `dist-web` erzeugt. Das Manifest, die Icons und der Service Worker liegen in `public` und werden beim Export übernommen. Asset-Pfade werden relativ gemacht, damit der Export auch unter einem Unterpfad wie GitHub Pages funktioniert. Die App kann im unterstützten Browser über die Installationsfunktion als PWA installiert werden.

## Prüfungen

```bash
npm test
npm run typecheck
npm run build:web
```

## Hinweise

Kursalerts werden bei der Kursaktualisierung als lokale Benachrichtigung ausgegeben. Im Browser werden sie über die Web-Benachrichtigungs-API angezeigt, sofern die Berechtigung erteilt wurde; dafür sind HTTPS oder localhost erforderlich. Für echte Push-Nachrichten bei geschlossener App wird ein Backend mit Push-Dienst benötigt. Die Nutzung der öffentlich zugänglichen Yahoo-Finance- und Google-News-Endpunkte kann durch deren Nutzungsbedingungen und Ratelimits eingeschränkt sein.
