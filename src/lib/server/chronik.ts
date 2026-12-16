import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { building, dev } from '$app/env';
import type { Cookies } from '@sveltejs/kit';
import { meldung } from './abruf.js';

export const EREIGNISSE = ['start', 'runden', 'anmeldungen', 'beitritte'] as const;
export type Ereignis = (typeof EREIGNISSE)[number];
export type Tag = { tag: string } & Record<Ereignis, number>;

const berlin = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' });

/**
 * Zählt, was am Tag passiert, und sonst nichts: keine Adressen, keine SteamIDs, keine Uhrzeiten.
 * Ohne Datei bleibt alles im Arbeitsspeicher.
 */
export class Chronik {
	#tage = new Map<string, Record<Ereignis, number>>();
	#wartet: NodeJS.Timeout | undefined;

	constructor(private readonly datei?: string) {
		if (!datei) return;
		try {
			const daten = JSON.parse(readFileSync(datei, 'utf8')) as Record<string, unknown>;
			for (const [tag, werte] of Object.entries(daten)) {
				const w = werte as Partial<Record<Ereignis, number>>;
				this.#tage.set(
					tag,
					this.#zeile((e) => Number(w[e]) || 0)
				);
			}
		} catch (fehler) {
			if ((fehler as NodeJS.ErrnoException).code === 'ENOENT') return;
			console.error('Chronik nicht lesbar, fange neu an:', meldung(fehler));
			try {
				renameSync(datei, `${datei}.kaputt`);
			} catch {
				// Dann überschreiben wir sie eben.
			}
		}
	}

	#zeile = (wert: (e: Ereignis) => number) =>
		Object.fromEntries(EREIGNISSE.map((e) => [e, wert(e)])) as Record<Ereignis, number>;

	zaehle(was: Ereignis, jetzt = new Date()): void {
		const tag = berlin.format(jetzt);
		const zeile = this.#tage.get(tag) ?? this.#zeile(() => 0);
		zeile[was]++;
		this.#tage.set(tag, zeile);
		if (this.datei) this.#wartet ??= setTimeout(() => this.sichere(), 10_000).unref();
	}

	/** Schreibt erst daneben und tauscht dann, damit nie eine halbe Datei liegen bleibt. */
	sichere(): void {
		if (!this.datei || !this.#wartet) return;
		clearTimeout(this.#wartet);
		this.#wartet = undefined;
		try {
			mkdirSync(dirname(this.datei), { recursive: true });
			writeFileSync(
				`${this.datei}.neu`,
				JSON.stringify(Object.fromEntries(this.#tage), null, '\t')
			);
			renameSync(`${this.datei}.neu`, this.datei);
		} catch (fehler) {
			console.error('Chronik nicht gespeichert:', meldung(fehler));
		}
	}

	/** Der neueste Tag zuerst. */
	tage(): Tag[] {
		return [...this.#tage]
			.map(([tag, werte]) => ({ tag, ...werte }))
			.sort((a, b) => b.tag.localeCompare(a.tag));
	}
}

// Außerhalb des Programmordners, den räumt jeder Deploy auf.
const chronik = new Chronik(
	dev || building ? undefined : join(homedir(), '.local/share/steam-pokale/chronik.json')
);
process.on('sveltekit:shutdown', () => chronik.sichere());

/** Vorschau-Abrufe, Suchmaschinen und Skripte. Das Steam-Overlay ist dagegen ein echter Browser. */
const MASCHINE =
	/bot|crawl|spider|preview|externalhit|whatsapp|telegram|discord|slack|signal|steamchaturllookup|curl|wget|python|node|go-http|headless/i;
const COOKIE = 'nichtzaehlen';

export const zaehltNicht = (cookies: Cookies) => cookies.get(COOKIE) === '1';

export function stelleZaehlen(cookies: Cookies, mitzaehlen: boolean): void {
	if (mitzaehlen) cookies.delete(COOKIE, { path: '/' });
	else
		cookies.set(COOKIE, '1', {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			secure: !dev,
			maxAge: 365 * 24 * 3600
		});
}

export function zaehle(
	was: Ereignis,
	{ request, cookies }: { request: Request; cookies: Cookies }
) {
	const browser = request.headers.get('user-agent') ?? '';
	if (browser && !MASCHINE.test(browser) && !zaehltNicht(cookies)) chronik.zaehle(was);
}

export const alleTage = () => chronik.tage();
