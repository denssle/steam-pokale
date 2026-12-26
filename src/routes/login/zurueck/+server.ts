import { redirect } from '@sveltejs/kit';
import { JAHR, rundenAdresse, trittBei } from '#lib/runde.js';
import { zaehle } from '#lib/server/chronik.js';
import { einladungen } from '#lib/server/einladungen.js';
import { meldung } from '#lib/server/abruf.js';
import { pruefeAnmeldung } from '#lib/server/openid.js';
import { beendeAnmeldung, starteSitzung } from '#lib/server/sitzung.js';

export const GET = async ({ url, cookies, request }) => {
	const { status, runde, jahr, einladung } = beendeAnmeldung(cookies);
	let steamid: string | null = null;
	if (status && url.searchParams.get('status') === status) {
		try {
			steamid = await pruefeAnmeldung(
				url.searchParams,
				`${url.origin}/login/zurueck?status=${status}`
			);
		} catch (fehler) {
			console.error('Anmeldung:', meldung(fehler));
		}
	}
	if (!steamid) redirect(303, '/?anmeldung=fehlgeschlagen');
	starteSitzung(cookies, steamid);
	zaehle('anmeldungen', { request, cookies });
	if (einladung) {
		const ergebnis = einladungen.tritt(einladung, steamid);
		if (ergebnis === 'neu') zaehle('beitritte', { request, cookies });
		redirect(303, ergebnis === 'weg' ? '/freunde' : `/einladung/${einladung}`);
	}
	if (runde.length && trittBei(runde, steamid)) zaehle('beitritte', { request, cookies });
	redirect(303, runde.length ? rundenAdresse(runde, jahr ?? JAHR, steamid) : '/freunde');
};
