# Finwatch

Finwatch ist eine mobile Aktien-Watchlist-App mit Kursübersicht, Börsennews und konfigurierbaren Kursalerts.

## Funktionen

- Watchlist für bis zu 20 deutsche und US-Aktien
- Aktuelle Kurse über Twelve Data über ein Vercel-Backend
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
- Vercel Serverless Functions

## Start

```bash
npm install
npm start
```

Anschließend kann die App mit Expo Go auf einem Smartphone geöffnet werden.

## Twelve-Data-Backend

`api/quote.ts` stellt `GET /api/quote?symbol=...&exchange=...` bereit. Der Twelve-Data-API-Schlüssel wird serverseitig über `TWELVE_DATA_API_KEY` gelesen und nicht an den Client gesendet. Für native Clients muss `EXPO_PUBLIC_API_URL` auf die Base-URL des Backends gesetzt sein; im Browser kann die Same-Origin-URL verwendet werden. Die News-Ansicht verwendet weiterhin Google News.

## Prüfungen

```bash
npm test
npm run typecheck
```

## Hinweise

Kursalerts werden bei der Kursaktualisierung als lokale Benachrichtigung ausgegeben. Für echte Push-Nachrichten bei geschlossener App wird ein Backend mit Push-Dienst benötigt. Die Nutzung von Twelve Data und Google News kann durch Nutzungsbedingungen und Ratelimits eingeschränkt sein.
