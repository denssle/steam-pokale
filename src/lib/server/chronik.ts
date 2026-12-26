import { dev } from '$app/env';
import type { Cookies } from '@sveltejs/kit';
import { Ablage, ablageOrt } from './ablage.js';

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
	#ablage: Ablage;

	constructor(datei?: string) {
		this.#ablage = new Ablage(datei, 'Chronik', 10_000, () => Object.fromEntries(this.#tage));
		const daten = this.#ablage.lies();
		if (!daten || typeof daten !== 'object') return;
		for (const [tag, werte] of Object.entries(daten)) {
			const w = werte as Partial<Record<Ereignis, number>>;
			this.#tage.set(
				tag,
				this.#zeile((e) => Number(w[e]) || 0)
			);
		}
	}

	#zeile = (wert: (e: Ereignis) => number) =>
		Object.fromEntries(EREIGNISSE.map((e) => [e, wert(e)])) as Record<Ereignis, number>;

	zaehle(was: Ereignis, jetzt = new Date()): void {
		const tag = berlin.format(jetzt);
		const zeile = this.#tage.get(tag) ?? this.#zeile(() => 0);
		zeile[was]++;
		this.#tage.set(tag, zeile);
		this.#ablage.merke();
	}

	sichere(): void {
		this.#ablage.sichere();
	}

	/** Der neueste Tag zuerst. */
	tage(): Tag[] {
		return [...this.#tage]
			.map(([tag, werte]) => ({ tag, ...werte }))
			.sort((a, b) => b.tag.localeCompare(a.tag));
	}
}

const chronik = new Chronik(ablageOrt('chronik.json'));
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
