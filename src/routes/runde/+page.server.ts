import { redirect } from '@sveltejs/kit';
import {
	gemeinsameSpiele,
	genannteSpiele,
	lieblingsspiel,
	paare,
	spielezahl,
	vergebePokale
} from '#lib/pokale.js';
import { FARBEN, HOECHSTENS, JAHR } from '#lib/runde.js';
import { DEMO } from '#lib/server/demo.js';
import { STEAMID } from '#lib/server/eingabe.js';
import { holeRueckblick, holeSpielnamen, type Ergebnis } from '#lib/server/steam.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const demo = url.searchParams.has('demo');
	const ids = [...new Set(url.searchParams.getAll('p'))]
		.filter((id) => STEAMID.test(id))
		.slice(0, HOECHSTENS);
	if (!demo && !ids.length) redirect(303, '/');

	const ergebnisse: Ergebnis[] = demo
		? DEMO.map((rueckblick) => ({ status: 'ok', rueckblick }))
		: await Promise.all(ids.map((id) => holeRueckblick(id)));

	const runde = ergebnisse.flatMap((e) => (e.status === 'ok' ? [e.rueckblick] : []));
	const gemeinsam = gemeinsameSpiele(runde).slice(0, 12);
	const namen = await holeSpielnamen([
		...genannteSpiele(runde, JAHR),
		...gemeinsam.map((g) => g.appid)
	]);
	const alle = paare(runde);

	return {
		demo,
		jahr: JAHR,
		ids: demo ? [] : ids,
		leute: runde
			.map((r, i) => {
				const liebling = lieblingsspiel(r);
				return {
					steamid: r.steamid,
					name: r.name,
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
			e.status === 'ok' ? [] : [{ status: e.status, steamid: e.steamid, name: e.name }]
		),
		pokale: vergebePokale(runde, namen, JAHR),
		seelenverwandt: alle[0] ?? null,
		kulturschock: alle.length > 1 ? alle[alle.length - 1] : null,
		gemeinsam: gemeinsam.map((g) => ({ ...g, name: namen[g.appid] ?? `Spiel Nr. ${g.appid}` }))
	};
};
