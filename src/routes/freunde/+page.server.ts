import { redirect } from '@sveltejs/kit';
import { leseSitzung } from '#lib/server/sitzung.js';
import { holeFreunde, holeRueckblick, type Ergebnis } from '#lib/server/steam.js';
import { TEXTE } from '#lib/texte/index.js';
import type { PageServerLoad } from './$types';

/** Mehr prüfen wir nicht auf einmal, sonst ist die Bremse für alle anderen zu. */
const HOECHSTENS_PRUEFEN = 200;

export const load: PageServerLoad = async ({ cookies, locals }) => {
	const ich = leseSitzung(cookies);
	if (!ich) redirect(303, '/');

	const [meins, freunde] = await Promise.all([holeRueckblick(ich), holeFreunde(ich)]);
	const nenne = (steamid: string, name: string) =>
		name || TEXTE[locals.sprache].spieler(steamid.slice(-4));
	if (freunde.status !== 'ok')
		return {
			ich,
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
				zuPruefen.slice(i, i + 10).map((f) => holeRueckblick(f.steamid, f.name))
			))
		);

	return {
		ich,
		meins: meins.status,
		liste: 'ok' as const,
		offen: ergebnisse
			.flatMap((e) => (e.status === 'ok' ? [e.rueckblick] : []))
			.map((r) => ({ steamid: r.steamid, name: nenne(r.steamid, r.name), sekunden: r.sekunden }))
			.sort((a, b) => b.sekunden - a.sekunden),
		// Nur für die angemeldete Person selbst: Das ist ihre Freundesliste.
		zu: ergebnisse
			.flatMap((e) =>
				e.status === 'privat' ? [{ steamid: e.steamid, name: nenne(e.steamid, e.name) }] : []
			)
			.sort((a, b) => a.name.localeCompare(b.name, locals.sprache)),
		fehler: ergebnisse.filter((e) => e.status === 'fehler').length,
		ungeprueft: freunde.freunde.length - zuPruefen.length
	};
};
