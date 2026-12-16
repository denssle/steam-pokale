import type { Rueckblick, Spielnamen } from '#lib/typen.js';
import { Bremse } from './bremse.js';
import { leseVerweis, STEAMID } from './eingabe.js';
import { wandleUm, type SteamStats } from './umwandeln.js';

export const JAHR = 2026;

const API = 'https://api.steampowered.com';
/** Steams Antwortcode für „nicht freigegeben“ (EResult AccessDenied) */
const KEIN_ZUGRIFF = '15';
const STUNDE = 3_600_000;

export type Ergebnis =
	| { status: 'ok'; rueckblick: Rueckblick }
	| { status: 'privat'; steamid: string; name: string }
	| { status: 'fehler'; steamid: string; name: string };

/** Kleiner Zwischenspeicher im Arbeitsspeicher; gleichzeitige Anfragen teilen sich einen Abruf. */
class Speicher<T> {
	#eintraege = new Map<string, { bis: number; wert: Promise<T> }>();

	hole(schluessel: string, lade: () => Promise<T>, dauer: (wert: T) => number): Promise<T> {
		const da = this.#eintraege.get(schluessel);
		if (da && da.bis > Date.now()) return da.wert;

		const wert = lade();
		const eintrag = { bis: Infinity, wert };
		this.#eintraege.delete(schluessel);
		this.#eintraege.set(schluessel, eintrag);
		if (this.#eintraege.size > 500)
			this.#eintraege.delete(this.#eintraege.keys().next().value as string);
		const vergiss = () => {
			if (this.#eintraege.get(schluessel) === eintrag) this.#eintraege.delete(schluessel);
		};
		wert.then(
			(w) => {
				const ms = dauer(w);
				eintrag.bis = Date.now() + ms;
				// Wirklich vergessen, nicht nur für ungültig erklären.
				setTimeout(() => vergiss(), ms).unref();
			},
			() => vergiss()
		);
		return wert;
	}
}

const rueckblicke = new Speicher<Ergebnis>();
const verweise = new Speicher<string | null>();
const spielnamen = new Map<number, string>();

const bremse = new Bremse(240, 60_000);

/** Jeder Abruf bei Steam geht hier durch, damit niemand über uns Steam überrennt. */
async function frage(url: string): Promise<Response> {
	if (!bremse.frei()) throw new Error('Zu viele Abrufe bei Steam, kurze Pause');
	return fetch(url, { signal: AbortSignal.timeout(15_000) });
}

async function profil(pfad: string): Promise<{ steamid: string; name: string } | null> {
	const antwort = await frage(`https://steamcommunity.com/${pfad}?xml=1`);
	if (!antwort.ok) throw new Error(`Steam-Profil: HTTP ${antwort.status}`);
	const xml = await antwort.text();
	const steamid = /<steamID64>(\d+)<\/steamID64>/.exec(xml)?.[1];
	if (!steamid) return null;
	const name = /<steamID><!\[CDATA\[([\s\S]*?)\]\]><\/steamID>/.exec(xml)?.[1]?.trim();
	return { steamid, name: name || 'Namenlos' };
}

/** Findet die SteamID zu dem, was jemand eingefügt hat. null: gibt es nicht. */
export async function findeSteamid(text: string): Promise<string | null> {
	const verweis = leseVerweis(text);
	if (!verweis) return null;
	if (verweis.art === 'steamid') return verweis.wert;

	return verweise.hole(
		`${verweis.art}:${verweis.wert}`,
		async () => {
			if (verweis.art === 'profilname')
				return (await profil(`id/${verweis.wert}`))?.steamid ?? null;
			// Steam leitet auf /replay/<steamid>/<jahr> weiter, bei falschem Code zum Login.
			const antwort = await frage(`https://s.team/y${JAHR % 100}/${verweis.wert}`);
			await antwort.body?.cancel();
			if (!antwort.ok) throw new Error(`Replay-Link: HTTP ${antwort.status}`);
			const steamid = new URL(antwort.url).pathname.split('/')[2] ?? '';
			return STEAMID.test(steamid) ? steamid : null;
		},
		(wert) => (wert ? STUNDE : 60_000)
	);
}

export async function holeRueckblick(steamid: string): Promise<Ergebnis> {
	try {
		return await rueckblicke.hole(
			steamid,
			async () => {
				const [antwort, wer] = await Promise.all([
					frage(
						`${API}/ISaleFeatureService/GetUserYearInReview/v1/?steamid=${steamid}&year=${JAHR}`
					),
					// Ohne Namen geht es zur Not auch.
					profil(`profiles/${steamid}`).catch(() => null)
				]);
				const name = wer?.name ?? `Spieler ${steamid.slice(-4)}`;
				if (antwort.headers.get('x-eresult') === KEIN_ZUGRIFF)
					return { status: 'privat', steamid, name };
				if (!antwort.ok) throw new Error(`Rückblick: HTTP ${antwort.status}`);
				const { response } = (await antwort.json()) as { response?: { stats?: SteamStats } };
				if (!response?.stats?.playtime_stats) throw new Error('Rückblick ohne Inhalt');
				return { status: 'ok', rueckblick: wandleUm(steamid, name, response.stats) };
			},
			// „Privat“ nur kurz merken: Wer gerade freigibt, will nicht eine Stunde warten.
			(e) => (e.status === 'ok' ? STUNDE : 20_000)
		);
	} catch (fehler) {
		console.error(`Rückblick ${steamid}:`, fehler);
		return { status: 'fehler', steamid, name: `Spieler ${steamid.slice(-4)}` };
	}
}

/** Namen zu appids; was Steam nicht verrät, fehlt einfach. */
export async function holeSpielnamen(appids: number[]): Promise<Spielnamen> {
	const fehlend = [...new Set(appids)].filter((id) => !spielnamen.has(id));
	const bloecke = Array.from({ length: Math.ceil(fehlend.length / 100) }, (_, i) =>
		fehlend.slice(i * 100, (i + 1) * 100)
	);
	await Promise.all(
		bloecke.map(async (block) => {
			try {
				const anfrage = {
					ids: block.map((appid) => ({ appid })),
					context: { language: 'german', country_code: 'DE' },
					data_request: { include_basic_info: true }
				};
				const antwort = await frage(
					`${API}/IStoreBrowseService/GetItems/v1/?input_json=${encodeURIComponent(JSON.stringify(anfrage))}`
				);
				const { response } = (await antwort.json()) as {
					response?: { store_items?: { appid?: number; name?: string }[] };
				};
				for (const s of response?.store_items ?? [])
					if (s.appid && s.name) spielnamen.set(s.appid, s.name);
			} catch (fehler) {
				console.error('Spielnamen:', fehler);
			}
		})
	);
	return Object.fromEntries(
		appids.flatMap((id) => (spielnamen.has(id) ? [[id, spielnamen.get(id)!]] : []))
	);
}
