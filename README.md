# Steam-Pokale (Arbeitstitel)

Legt Steam-Rückblicke (Steam Replay 2026) nebeneinander und verleiht Pokale. SvelteKit mit
adapter-node, ohne Datenbank: Die Runde steckt in der URL (`/runde?p=<steamid>&p=<steamid>`).

```sh
npm install
npm run dev      # http://localhost:5173, Login braucht STEAM_API_KEY in .env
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
- **Rückblicke immer ohne Key abrufen.** Mit Key antwortet Steam aus Sicht des Key-Besitzers und
  liefert auch „Nur Freunde“-Rückblicke seiner Freunde (2026-12-16: 14 zusätzliche). Auf einer
  öffentlichen Seite dürfen die nicht landen. Der Key holt nur Freundesliste und Namen.
- Steams Login (OpenID) liefert nur die SteamID, kein Zugriffsrecht. „Nur Freunde“-Rückblicke
  bleiben für eine Website deshalb unerreichbar.

## Aufbau

- `src/lib/pokale.ts`: Pokal-Regeln, Ähnlichkeit, gemeinsame Spiele. Neuer Pokal = neuer Eintrag in
  `REGELN` und seine Texte in jeder Sprache.
- `src/lib/texte/`: alle Texte, Deutsch und Englisch. `de.ts` gibt die Form vor, fehlt in einer anderen
  Sprache etwas, scheitert die Typprüfung. Es gilt das Cookie `sprache` (Knopf in der Fußzeile), sonst
  `Accept-Language`. Geteilte Links sieht jeder in seiner eigenen
  Sprache. Das `sprache=` darin bestimmt nur den Text der Link-Vorschau im Chat.
- `src/lib/server/steam.ts`: was wir Steam fragen. Rückblicke gelten eine Stunde, „privat“ in der
  Freundesliste zehn Minuten, sonst 20 Sekunden. Alles nur im Arbeitsspeicher.
- `src/lib/server/abruf.ts`: jeder Abruf bei Steam geht hier durch. Je Minute 400 insgesamt, 100 je
  Adresse, 250 je angemeldetem Konto. Die Adresse ist der letzte Eintrag in `X-Forwarded-For`
  (`src/hooks.server.ts`).
- `src/lib/runde.ts`: das Jahr (`JAHR`) und die Größe der Runde.
- `src/lib/server/umwandeln.ts`: Rohdaten → `Rueckblick`.
- `src/lib/server/bilder.ts`: Profilbilder, durchgereicht über `/bild/<kennung>`. Der Browser der Besucher
  holt nichts direkt bei Steam, die CSP erlaubt es auch nicht.
- `src/lib/spitznamen.svelte.ts`: Spitznamen, nur im `localStorage` des Besuchers. Steam gibt seine
  eigenen nur dem angemeldeten Konto selbst (`GetNicknameList`), an die kommen wir nicht heran.
- `static/vorschau-*.png`: Bilder für die Link-Vorschau, gebaut mit `node tools/vorschaubild.mjs` aus
  `tools/vorschaubild.html` (braucht Firefox).
- `/beitreten?p=…`: hängt die angemeldete Person an eine Runde an, notfalls mit Umweg über den Login.
  Gespeichert wird nichts, die neue Runde steht nur im neuen Link.
- `/chronik`: Strichliste je Tag (`src/lib/server/chronik.ts`), auf dem Server in
  `~/.local/share/steam-pokale/chronik.json`, also außerhalb des Programmordners. Lokal mit
  `npm run dev` nur im Arbeitsspeicher.
- `/datenschutz`: Wer an Cookies, Logs, Zwischenspeichern oder Abrufen etwas ändert, passt auch diesen
  Text an (`datenschutz` in `src/lib/texte/`).
- `src/lib/testrunde.ts`: erfundene Runde, nur für die Tests.

## Offen

- Test mit mindestens zwei echten Rückblicken
- **Alle Jahre:** Rückblicke gibt es seit 2022, die Abfrage nimmt das Jahr schon als Parameter. Dafür
  muss `JAHR` aus `src/lib/runde.ts` in die Adresse wandern (z. B. `&j=2025`), in den Schlüssel des
  Zwischenspeichers und in die Pokale mit Jahresbezug. Dazu eine Jahresauswahl auf der Runde.
- **Offene Einladung:** ein fester Link, über den man beitritt und den alle aktuell sehen, statt bei
  jedem Beitritt einen neuen Link zu erzeugen. Braucht Speicher auf dem Server (eine JSON-Datei wie
  bei der Chronik genügt, keine Datenbank): zufällige Kennung → SteamIDs. Vorher klären: wann
  Einladungen verfallen, wer jemanden entfernen darf, und den Datenschutztext anpassen.
- **Rückblick-Link statt Anmeldung:** beim Mitmachen den Link zum eigenen Rückblick oder Profil
  einfügen, wir lesen die SteamID heraus. Nur geprüfte SteamIDs übernehmen, nie fremde Adressen
  abrufen. Profil-Kurznamen (`/id/…`) bräuchten `ResolveVanityURL` mit API-Key, das ist erlaubt,
  die Rückblicke selbst weiterhin ohne Key.

## Deploy

Jeder Push auf `main` läuft durch `.github/workflows/pipeline.yml`: prüfen, testen, bauen,
Rauchtest, dann per rsync auf den Uberspace und Neustart. Online unter
<https://steam-pokale.enzlor.uber.space>, der laufende Stand steht unter `/api/health`.

- Auf den Server kommt nur der fertige Build nach `~/steam-pokale-app/`; Laufzeit-Abhängigkeiten
  gibt es keine, deshalb dort auch kein `npm ci`.
- Dienst `steam-pokale` (`~/etc/services.d/steam-pokale.ini`, mit `PORT` 5176 und `ORIGIN`).
  Log: `supervisorctl tail -5000 steam-pokale stderr`
- `STEAM_API_KEY` steht nur auf dem Server in `~/etc/steam-pokale.env` (0600), lokal in `.env`.
  Fehlt er, verschwindet der Login-Knopf. Neue Runden gehen dann nicht, geteilte Links schon.
- Secrets: `UBERSPACE_HOST`, `UBERSPACE_USER`, `DEPLOY_KEY_PRIVATE`.

## Lizenz

MIT, siehe `LICENSE`. Privates Spaßprojekt, gehört nicht zu Valve oder Steam.
