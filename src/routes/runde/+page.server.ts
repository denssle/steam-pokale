import { redirect } from '@sveltejs/kit';
import {
	gemeinsameSpiele,
	genannteSpiele,
	lieblingsspiel,
	paare,
	spielezahl,
	vergebePokale
} from '#lib/pokale.js';
import {
	FARBEN,
	HOECHSTENS,
	JAHRE,
	leseJahr,
	leseRunde,
	rundenAdresse,
	rundenSuche
} from '#lib/runde.js';
import { holeRueckblick, holeSpielnamen, loginMoeglich } from '#lib/server/steam.js';
import { zaehle } from '#lib/server/chronik.js';
import { leseSitzung } from '#lib/server/sitzung.js';
import { TEXTE } from '#lib/texte/index.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals, cookies, request }) => {
	const t = TEXTE[locals.sprache];
	const nenne = (name: string, steamid: string) => name || t.spieler(steamid.slice(-4));
	const ids = leseRunde(url.searchParams);
	if (!ids.length) redirect(303, '/');
	const jahr = leseJahr(url.searchParams);

	const ergebnisse = await Promise.all(ids.map((id) => holeRueckblick(id, jahr)));

	const ich = leseSitzung(cookies);
	const dabei = ich !== null && ids.includes(ich);
	zaehle('runden', { request, cookies });

	const runde = ergebnisse.flatMap((e) => (e.status === 'ok' ? [e.rueckblick] : []));
	const gemeinsam = gemeinsameSpiele(runde).slice(0, 12);
	const namen = await holeSpielnamen(
		[...genannteSpiele(runde, jahr), ...gemeinsam.map((g) => g.appid)],
		locals.sprache
	);
	const bilder = new Map(ergebnisse.map((e) => [e.steamid, e.bild]));
	const alle = paare(runde);

	return {
		jahr,
		jahre: JAHRE.map((j) => ({ jahr: j, href: rundenAdresse(ids, j) })).reverse(),
		/** Nur wer gerade selbst beigetreten ist, sieht den Hinweis. */
		neuDabei: dabei && url.searchParams.has('neu'),
		voll: !dabei && ids.length >= HOECHSTENS,
		beitreten:
			!dabei && ids.length < HOECHSTENS && loginMoeglich()
				? `/beitreten?${rundenSuche(ids, jahr)}`
				: null,
		leute: runde
			.map((r, i) => {
				const liebling = lieblingsspiel(r);
				return {
					steamid: r.steamid,
					name: nenne(r.name, r.steamid),
					bild: bilder.get(r.steamid) ?? null,
					farbe: FARBEN[i],
					sekunden: r.sekunden,
					spiele: spielezahl(r),
					serie: r.serie,
					erfolge: r.erfolge,
					liebling: liebling
						? {
								name: namen[liebling.appid] ?? t.spiel(liebling.appid),
								sekunden: liebling.sekunden,
								anteil: r.sekunden ? liebling.sekunden / r.sekunden : 0
							}
						: null
				};
			})
			.sort((a, b) => b.sekunden - a.sekunden),
		fehlende: ergebnisse.flatMap((e) =>
			e.status === 'ok'
				? []
				: [{ status: e.status, steamid: e.steamid, name: nenne(e.name, e.steamid) }]
		),
		pokale: vergebePokale(runde, namen, jahr, t),
		seelenverwandt: alle[0] ?? null,
		kulturschock: alle.length > 1 ? alle[alle.length - 1] : null,
		gemeinsam: gemeinsam.map((g) => ({ ...g, name: namen[g.appid] ?? t.spiel(g.appid) }))
	};
};
