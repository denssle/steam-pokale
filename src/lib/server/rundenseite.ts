import {
	gemeinsameSpiele,
	genannteSpiele,
	lieblingsspiel,
	paare,
	spielezahl,
	vergebePokale
} from '#lib/pokale.js';
import { FARBEN } from '#lib/runde.js';
import { TEXTE, type Sprache } from '#lib/texte/index.js';
import { holeRueckblick, holeSpielnamen } from './steam.js';

/** Alles, was Runde und offene Einladung gemeinsam zeigen. */
export async function werteAus(ids: string[], jahr: number, sprache: Sprache) {
	const t = TEXTE[sprache];
	const nenne = (name: string, steamid: string) => name || t.spieler(steamid.slice(-4));
	const ergebnisse = await Promise.all(ids.map((id) => holeRueckblick(id, jahr)));

	const runde = ergebnisse.flatMap((e) => (e.status === 'ok' ? [e.rueckblick] : []));
	const gemeinsam = gemeinsameSpiele(runde).slice(0, 12);
	const namen = await holeSpielnamen(
		[...genannteSpiele(runde, jahr), ...gemeinsam.map((g) => g.appid)],
		sprache
	);
	const bilder = new Map(ergebnisse.map((e) => [e.steamid, e.bild]));
	const alle = paare(runde);

	return {
		jahr,
		ids,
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
}

export type Auswertung = Awaited<ReturnType<typeof werteAus>>;
