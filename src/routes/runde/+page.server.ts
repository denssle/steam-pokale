import { redirect } from '@sveltejs/kit';
import { HOECHSTENS, leseJahr, leseRunde, rundenSuche } from '#lib/runde.js';
import { zaehle } from '#lib/server/chronik.js';
import { werteAus } from '#lib/server/rundenseite.js';
import { leseSitzung } from '#lib/server/sitzung.js';
import { loginMoeglich } from '#lib/server/steam.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals, cookies, request }) => {
	const ids = leseRunde(url.searchParams);
	if (!ids.length) redirect(303, '/');
	const jahr = leseJahr(url.searchParams);

	const auswertung = await werteAus(ids, jahr, locals.sprache);
	const ich = leseSitzung(cookies);
	const dabei = ich !== null && ids.includes(ich);
	zaehle('runden', { request, cookies });

	return {
		...auswertung,
		/** Nur wer gerade selbst beigetreten ist, sieht den Hinweis. */
		neuDabei: dabei && url.searchParams.has('neu'),
		voll: !dabei && ids.length >= HOECHSTENS,
		beitreten:
			!dabei && ids.length < HOECHSTENS && loginMoeglich()
				? `/beitreten?${rundenSuche(ids, jahr)}`
				: null,
		/** Angemeldet kann man aus der Runde eine offene Einladung machen. */
		einladen: ich !== null
	};
};
