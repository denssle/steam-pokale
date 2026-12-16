# Steam-Pokale (Arbeitstitel)

Legt Steam-Rückblicke (Steam Replay 2026) nebeneinander und verleiht Pokale. SvelteKit mit
adapter-node, ohne Datenbank: Die Runde steckt in der URL (`/runde?p=<steamid>&p=<steamid>`).

```sh
npm install
npm run dev      # http://localhost:5173, Demo unter /runde?demo
npm test
npm run check
```

## Woher die Daten kommen

`ISaleFeatureService/GetUserYearInReview/v1/?steamid=…&year=2026` auf `api.steampowered.com`.
Stand 2026-12-16 geht das ohne API-Key. Die Schnittstelle ist nicht offiziell dokumentiert; die
Felder stehen in `webui/service_salefeature.proto` im Repo SteamTracking/Protobufs.

- Nur Rückblicke auf „Öffentlich“ sind lesbar, sonst kommt `x-eresult: 15`. Freigaben gelten
  anscheinend je Jahr.
- Exakte Spielzeiten gibt es nur für die zehn meistgespielten Spiele, sonst gerundete Anteile.
- Gespielt wird monatsgenau erfasst. Ob Leute wirklich _zusammen_ gespielt haben, steht nirgends.
- Steams Login (OpenID) liefert nur die SteamID, kein Zugriffsrecht. „Nur Freunde“-Rückblicke
  bleiben für eine Website deshalb unerreichbar.

## Aufbau

- `src/lib/pokale.ts`: Pokal-Regeln, Ähnlichkeit, gemeinsame Spiele. Neuer Pokal = neuer Eintrag in `REGELN`.
- `src/lib/server/eingabe.ts`: erkennt eingefügte Links. Abruf-Adressen baut immer der Server selbst.
- `src/lib/server/steam.ts`: Abrufe und Zwischenspeicher (eine Stunde, nur im Arbeitsspeicher).
- `src/lib/server/umwandeln.ts`: Rohdaten → `Rueckblick`.
- `src/lib/server/demo.ts`: erfundene Demo-Runde.

## Offen

- Test mit mindestens zwei echten Rückblicken
- Steam-Login und Freundesliste (braucht einen Steam-API-Key)

## Deploy

Jeder Push auf `main` läuft durch `.github/workflows/pipeline.yml`: prüfen, testen, bauen,
Rauchtest, dann per rsync auf den Uberspace und Neustart. Online unter
<https://steam-pokale.enzlor.uber.space>, der laufende Stand steht unter `/api/health`.

- Auf den Server kommt nur der fertige Build nach `~/steam-pokale-app/`; Laufzeit-Abhängigkeiten
  gibt es keine, deshalb dort auch kein `npm ci`.
- Dienst `steam-pokale` (`~/etc/services.d/steam-pokale.ini`, mit `PORT` 5176 und `ORIGIN`).
  Log: `supervisorctl tail -5000 steam-pokale stderr`
- Secrets: `UBERSPACE_HOST`, `UBERSPACE_USER`, `DEPLOY_KEY_PRIVATE`.
