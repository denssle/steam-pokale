import { STEAM_API_KEY } from '$app/env/private';
import { JAHR } from '#lib/runde.js';
import type { Sprache } from '#lib/texte/index.js';
import type { Rueckblick, Spielnamen } from '#lib/typen.js';
import { frage, meldung } from './abruf.js';
import { bildkennung } from './bilder.js';
import { Speicher } from './speicher.js';
import { wandleUm, type SteamStats } from './umwandeln.js';

const API = 'https://api.steampowered.com';
/** Steams Antwortcode für „nicht freigegeben“ (EResult AccessDenied) */
const KEIN_ZUGRIFF = '15';
const MINUTE = 60_000;
const STUNDE = 60 * MINUTE;

export interface Profil {
	/** Leer, wenn Steam gerade keinen verrät */
	name: string;
	/** Kennung des Profilbilds, siehe bilder.ts */
	bild: string | null;
}

export type Ergebnis = { steamid: string } & Profil &
	({ status: 'ok'; rueckblick: Rueckblick } | { status: 'privat' } | { status: 'fehler' });

/** null: nicht freigegeben */
const rueckblicke = new Speicher<Rueckblick | null>();
const profile = new Speicher<Profil | null>();
const STEAM_SPRACHE: Record<Sprache, string> = { de: 'german', en: 'english' };
/** Schlüssel: Sprache und appid. Ohne Namen (null) fragen wir erst nach einer Stunde wieder. */
const spielnamen = new Map<string, { name: string | null; bis: number }>();

async function ladeProfil(steamid: string): Promise<Profil | null> {
	const antwort = await frage(`https://steamcommunity.com/profiles/${steamid}?xml=1`);
	if (!antwort.ok) throw new Error(`Steam-Profil: HTTP ${antwort.status}`);
	const xml = await antwort.text();
	const name = /<steamID><!\[CDATA\[([\s\S]*?)\]\]><\/steamID>/.exec(xml)?.[1]?.trim();
	const bild = /<avatarMedium><!\[CDATA\[[^\]]*\/([0-9a-f]{40})_medium\.jpg\]\]>/.exec(xml)?.[1];
	return name ? { name, bild: bildkennung(bild) } : null;
}

/** Name und Bild zur SteamID; beides leer, wenn Steam gerade nichts verrät. */
async function holeProfil(steamid: string): Promise<Profil> {
	const leer = { name: '', bild: null };
	try {
		const profil = await profile.hole(
			steamid,
			() => ladeProfil(steamid),
			(wert) => (wert ? STUNDE : MINUTE)
		);
		return profil ?? leer;
	} catch {
		return leer;
	}
}

/**
 * Bewusst OHNE API-Key: Mit Key antwortet Steam aus Sicht seines Besitzers und gibt auch
 * Rückblicke heraus, die nur für dessen Freunde gedacht sind. Hier soll nur Öffentliches landen.
 *
 * Mit `bekannt` (Freundesliste) darf ein „privat“ zehn Minuten alt sein. Ohne gilt es nur
 * kurz: Wer gerade selbst freigibt, will nicht warten.
 */
export async function holeRueckblick(steamid: string, bekannt?: Profil): Promise<Ergebnis> {
	const abruf = rueckblicke.hole(
		steamid,
		async () => {
			const antwort = await frage(
				`${API}/ISaleFeatureService/GetUserYearInReview/v1/?steamid=${steamid}&year=${JAHR}`
			);
			if (antwort.headers.get('x-eresult') === KEIN_ZUGRIFF) return null;
			if (!antwort.ok) throw new Error(`HTTP ${antwort.status}`);
			const { response } = (await antwort.json()) as { response?: { stats?: SteamStats } };
			if (!response?.stats?.playtime_stats) throw new Error('ohne Inhalt');
			return wandleUm(steamid, '', response.stats);
		},
		(wert) => (wert ? STUNDE : 10 * MINUTE),
		(wert) => (wert ? STUNDE : bekannt ? 10 * MINUTE : 20_000)
	);
	const [ergebnis, { name, bild }] = await Promise.all([
		abruf.then(
			(rueckblick) => ({ rueckblick }),
			(fehler: unknown) => {
				console.error('Rückblick:', meldung(fehler));
				return null;
			}
		),
		bekannt ?? holeProfil(steamid)
	]);
	if (!ergebnis) return { status: 'fehler', steamid, name, bild };
	if (!ergebnis.rueckblick) return { status: 'privat', steamid, name, bild };
	return { status: 'ok', steamid, name, bild, rueckblick: { ...ergebnis.rueckblick, name } };
}

export const loginMoeglich = () => STEAM_API_KEY !== '';

export type Freunde =
	| { status: 'ok'; freunde: ({ steamid: string } & Profil)[] }
	| { status: 'privat' }
	| { status: 'fehler' };

/** Nur für die angemeldete Person selbst aufrufen, nie für fremde SteamIDs. */
export async function holeFreunde(steamid: string): Promise<Freunde> {
	const key = STEAM_API_KEY;
	try {
		const antwort = await frage(
			`${API}/ISteamUser/GetFriendList/v1/?key=${key}&steamid=${steamid}&relationship=friend`
		);
		if (antwort.status === 401) return { status: 'privat' };
		if (!antwort.ok) throw new Error(`HTTP ${antwort.status}`);
		const { friendslist } = (await antwort.json()) as {
			friendslist?: { friends?: { steamid: string }[] };
		};
		const ids = (friendslist?.friends ?? []).map((f) => f.steamid);

		const bekannt = new Map<string, Profil>();
		for (let i = 0; i < ids.length; i += 100) {
			const a = await frage(
				`${API}/ISteamUser/GetPlayerSummaries/v2/?key=${key}&steamids=${ids.slice(i, i + 100).join(',')}`
			);
			if (!a.ok) throw new Error(`Namen: HTTP ${a.status}`);
			const { response } = (await a.json()) as {
				response?: { players?: { steamid: string; personaname: string; avatarhash?: string }[] };
			};
			for (const p of response?.players ?? [])
				bekannt.set(p.steamid, { name: p.personaname, bild: bildkennung(p.avatarhash) });
		}
		return {
			status: 'ok',
			freunde: ids.map((id) => ({
				steamid: id,
				...(bekannt.get(id) ?? { name: '', bild: null })
			}))
		};
	} catch (fehler) {
		console.error('Freundesliste:', meldung(fehler));
		return { status: 'fehler' };
	}
}

/** Namen zu appids; was Steam nicht verrät, fehlt einfach. */
export async function holeSpielnamen(appids: number[], sprache: Sprache): Promise<Spielnamen> {
	const schluessel = (appid: number) => `${sprache}:${appid}`;
	const fehlend = [...new Set(appids)].filter(
		(id) => (spielnamen.get(schluessel(id))?.bis ?? 0) <= Date.now()
	);
	const bloecke = Array.from({ length: Math.ceil(fehlend.length / 100) }, (_, i) =>
		fehlend.slice(i * 100, (i + 1) * 100)
	);
	await Promise.all(
		bloecke.map(async (block) => {
			try {
				const anfrage = {
					ids: block.map((appid) => ({ appid })),
					context: { language: STEAM_SPRACHE[sprache], country_code: 'DE' },
					data_request: { include_basic_info: true }
				};
				const antwort = await frage(
					`${API}/IStoreBrowseService/GetItems/v1/?input_json=${encodeURIComponent(JSON.stringify(anfrage))}`
				);
				if (!antwort.ok) throw new Error(`HTTP ${antwort.status}`);
				const { response } = (await antwort.json()) as {
					response?: { store_items?: { appid?: number; name?: string }[] };
				};
				if (!response?.store_items) throw new Error('ohne Inhalt');
				const namen = new Map(response.store_items.map((s) => [s.appid, s.name]));
				for (const appid of block) {
					const name = namen.get(appid) || null;
					spielnamen.set(schluessel(appid), { name, bis: name ? Infinity : Date.now() + STUNDE });
				}
			} catch (fehler) {
				console.error('Spielnamen:', meldung(fehler));
			}
		})
	);
	return Object.fromEntries(
		appids.flatMap((id) => {
			const name = spielnamen.get(schluessel(id))?.name;
			return name ? [[id, name]] : [];
		})
	);
}
