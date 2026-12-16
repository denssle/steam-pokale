import { redirect } from '@sveltejs/kit';
import {
	gemeinsameSpiele,
	genannteSpiele,
	lieblingsspiel,
	paare,
	spielezahl,
	vergebePokale
} from '#lib/pokale.js';
import { FARBEN, HOECHSTENS, JAHR, STEAMID } from '#lib/runde.js';
import { holeRueckblick, holeSpielnamen } from '#lib/server/steam.js';
import { TEXTE } from '#lib/texte/index.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals }) => {
	const t = TEXTE[locals.sprache];
	const nenne = (name: string, steamid: string) => name || t.spieler(steamid.slice(-4));
	const ids = [...new Set(url.searchParams.getAll('p'))]
		.filter((id) => STEAMID.test(id))
		.slice(0, HOECHSTENS);
	if (!ids.length) redirect(303, '/');

	const ergebnisse = await Promise.all(ids.map((id) => holeRueckblick(id)));

	const runde = ergebnisse.flatMap((e) => (e.status === 'ok' ? [e.rueckblick] : []));
	const gemeinsam = gemeinsameSpiele(runde).slice(0, 12);
	const namen = await holeSpielnamen(
		[...genannteSpiele(runde, JAHR), ...gemeinsam.map((g) => g.appid)],
		locals.sprache
	);
	const bilder = new Map(ergebnisse.map((e) => [e.steamid, e.bild]));
	const alle = paare(runde);

	return {
		jahr: JAHR,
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
					liebling: liebling ? (namen[liebling.appid] ?? null) : null
				};
			})
			.sort((a, b) => b.sekunden - a.sekunden),
		fehlende: ergebnisse.flatMap((e) =>
			e.status === 'ok'
				? []
				: [{ status: e.status, steamid: e.steamid, name: nenne(e.name, e.steamid) }]
		),
		pokale: vergebePokale(runde, namen, JAHR, t),
		seelenverwandt: alle[0] ?? null,
		kulturschock: alle.length > 1 ? alle[alle.length - 1] : null,
		gemeinsam: gemeinsam.map((g) => ({ ...g, name: namen[g.appid] ?? t.spiel(g.appid) }))
	};
};
