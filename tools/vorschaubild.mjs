// Baut die Bilder für die Link-Vorschau: node tools/vorschaubild.mjs
// Braucht Firefox, notfalls mit Pfad: FIREFOX=/pfad/zu/firefox
import { spawnSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const wurzel = resolve(fileURLToPath(new URL('..', import.meta.url)));
const firefox = process.env.FIREFOX ?? 'firefox';
if (spawnSync(firefox, ['--version']).status !== 0) {
	console.error(`Firefox nicht gefunden: ${firefox}`);
	process.exit(1);
}

const ARTEN = { '.html': 'text/html', '.woff2': 'font/woff2' };
const server = createServer((anfrage, antwort) => {
	const datei = resolve(join(wurzel, new URL(anfrage.url, 'http://x').pathname));
	try {
		if (!datei.startsWith(wurzel + sep)) throw new Error('außerhalb');
		const inhalt = readFileSync(datei);
		antwort.setHeader('Content-Type', ARTEN[extname(datei)] ?? 'text/plain');
		antwort.end(inhalt);
	} catch {
		antwort.writeHead(404).end();
	}
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');

const profil = mkdtempSync(join(tmpdir(), 'vorschaubild-'));
try {
	for (const sprache of ['de', 'en']) {
		const ziel = join(wurzel, 'static', `vorschau-${sprache}.png`);
		const adresse = `http://127.0.0.1:${server.address().port}/tools/vorschaubild.html?sprache=${sprache}`;
		const lauf = spawn(
			firefox,
			[
				'--headless',
				'--no-remote',
				'--profile',
				profil,
				'--window-size=1200,630',
				`--screenshot=${ziel}`,
				adresse
			],
			{ stdio: 'ignore' }
		);
		const [code] = await once(lauf, 'exit');
		if (code !== 0) throw new Error(`Firefox endete mit ${code}`);
		console.log(ziel);
	}
} finally {
	server.close();
	rmSync(profil, { recursive: true, force: true });
}
