import { error, fail, redirect } from '@sveltejs/kit';
import { HOECHSTENS, leseJahr } from '#lib/runde.js';
import { schickeZuSteam } from '#lib/server/anmeldung.js';
import { zaehle } from '#lib/server/chronik.js';
import { einladungen, KENNUNG, TAGE } from '#lib/server/einladungen.js';
import { werteAus } from '#lib/server/rundenseite.js';
import { leseSitzung } from '#lib/server/sitzung.js';
import { loginMoeglich } from '#lib/server/steam.js';
import type { Actions, PageServerLoad } from './$types';

const TAG = 24 * 3600 * 1000;
/** 410: Den Link gab es mal, die Einladung ist aber verfallen oder leer. */
const hole = (kennung: string) => {
	const einladung = KENNUNG.test(kennung) ? einladungen.hole(kennung) : undefined;
	if (!einladung) error(410, 'Einladung verfallen');
	return einladung;
};

export const load: PageServerLoad = async ({ params, url, locals, cookies, request }) => {
	const einladung = hole(params.kennung);
	// Umschalten zeigt nur ein anderes Jahr, die Einladung selbst bleibt bei ihrem.
	const jahr = url.searchParams.has('j') ? leseJahr(url.searchParams) : einladung.jahr;
	const ich = leseSitzung(cookies);
	const dabei = ich !== null && einladung.leute.includes(ich);
	zaehle('runden', { request, cookies });

	return {
		...(await werteAus(einladung.leute, jahr, locals.sprache)),
		kennung: params.kennung,
		eigenesJahr: einladung.jahr,
		einladungsname: einladung.name ?? null,
		dabei,
		ersteller: ich !== null && ich === einladung.ersteller,
		ich,
		voll: einladung.leute.length >= HOECHSTENS,
		login: loginMoeglich(),
		bis: new Date(einladung.zuletzt + TAGE * TAG).toISOString().slice(0, 10)
	};
};

export const actions: Actions = {
	beitreten: async ({ params, url, cookies, request }) => {
		hole(params.kennung);
		const ich = leseSitzung(cookies);
		if (!ich) {
			if (!loginMoeglich()) return fail(503);
			schickeZuSteam(url.origin, cookies, { einladung: params.kennung });
		}
		if (einladungen.tritt(params.kennung, ich) === 'neu') zaehle('beitritte', { request, cookies });
		redirect(303, `/einladung/${params.kennung}`);
	},
	benennen: async ({ params, cookies, request }) => {
		hole(params.kennung);
		const ich = leseSitzung(cookies);
		if (!ich) return fail(401);
		if (!einladungen.benenne(params.kennung, (await request.formData()).get('name'), ich))
			return fail(403);
		redirect(303, `/einladung/${params.kennung}`);
	},
	rausnehmen: async ({ params, cookies, request }) => {
		hole(params.kennung);
		const ich = leseSitzung(cookies);
		if (!ich) return fail(401);
		const wer = String((await request.formData()).get('wer') ?? ich);
		if (!einladungen.nimmRaus(params.kennung, wer, ich)) return fail(403);
		redirect(303, einladungen.hole(params.kennung) ? `/einladung/${params.kennung}` : '/freunde');
	}
};
