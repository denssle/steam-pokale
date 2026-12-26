import { redirect } from '@sveltejs/kit';
import { leseJahr } from '#lib/runde.js';
import { einladungen, TAGE } from '#lib/server/einladungen.js';
import { leseSitzung } from '#lib/server/sitzung.js';
import { holeFreunde, holeRueckblick, type Ergebnis } from '#lib/server/steam.js';
import { TEXTE } from '#lib/texte/index.js';
import type { PageServerLoad } from './$types';

/** Mehr prüfen wir nicht auf einmal, sonst ist die Bremse für alle anderen zu. */
const HOECHSTENS_PRUEFEN = 200;

export const load: PageServerLoad = async ({ cookies, locals, url }) => {
	const ich = leseSitzung(cookies);
	if (!ich) redirect(303, '/');
	const jahr = leseJahr(url.searchParams);

	const [meins, freunde] = await Promise.all([holeRueckblick(ich, jahr), holeFreunde(ich)]);
	const t = TEXTE[locals.sprache];
	// Namen kennen wir aus der Freundesliste, alle anderen heißen „Spieler 1234“.
	const bekannt = new Map(
		freunde.status === 'ok' ? freunde.freunde.map((f) => [f.steamid, f.name]) : []
	);
	bekannt.set(ich, meins.name);
	/** Nur für die angemeldete Person selbst: ihre offenen Einladungen */
	const meineEinladungen = einladungen.vonPerson(ich).map((e) => ({
		kennung: e.kennung,
		jahr: e.jahr,
		eigen: e.ersteller === ich,
		name: e.name ?? null,
		bis: new Date(e.zuletzt + TAGE * 24 * 3600 * 1000).toISOString().slice(0, 10),
		leute: e.leute.map((steamid) => ({
			steamid,
			name: bekannt.get(steamid) || t.spieler(steamid.slice(-4))
		}))
	}));
	const zeige = ({ steamid, name, bild }: Ergebnis) => ({
		steamid,
		name: name || TEXTE[locals.sprache].spieler(steamid.slice(-4)),
		bild
	});
	if (freunde.status !== 'ok')
		return {
			jahr,
			ich,
			einladungen: meineEinladungen,
			meins: meins.status,
			liste: freunde.status,
			offen: [],
			zu: [],
			fehler: 0,
			ungeprueft: 0
		};

	const zuPruefen = freunde.freunde.slice(0, HOECHSTENS_PRUEFEN);
	const ergebnisse: Ergebnis[] = [];
	for (let i = 0; i < zuPruefen.length; i += 10)
		ergebnisse.push(
			...(await Promise.all(
				zuPruefen.slice(i, i + 10).map((f) => holeRueckblick(f.steamid, jahr, f))
			))
		);

	return {
		jahr,
		ich,
		einladungen: meineEinladungen,
		meins: meins.status,
		liste: 'ok' as const,
		offen: ergebnisse
			.flatMap((e) => (e.status === 'ok' ? [{ ...zeige(e), sekunden: e.rueckblick.sekunden }] : []))
			.sort((a, b) => b.sekunden - a.sekunden),
		// Nur für die angemeldete Person selbst: Das ist ihre Freundesliste.
		zu: ergebnisse
			.flatMap((e) => (e.status === 'privat' ? [zeige(e)] : []))
			.sort((a, b) => a.name.localeCompare(b.name, locals.sprache)),
		fehler: ergebnisse.filter((e) => e.status === 'fehler').length,
		ungeprueft: freunde.freunde.length - zuPruefen.length
	};
};
