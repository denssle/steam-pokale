import { redirect } from '@sveltejs/kit';
import { leseRunde, rundenAdresse, trittBei } from '#lib/runde.js';
import { zaehle } from '#lib/server/chronik.js';
import { leseSitzung } from '#lib/server/sitzung.js';
import { schickeZuSteam } from '#lib/server/anmeldung.js';
import { loginMoeglich } from '#lib/server/steam.js';

/** Die Runde aus der Adresse, aber mit dir. Wer noch nicht angemeldet ist, macht den Umweg über Steam. */
export const GET = ({ url, cookies, request }) => {
	const runde = leseRunde(url.searchParams);
	const ich = leseSitzung(cookies);
	if (ich) {
		if (trittBei(runde, ich)) zaehle('beitritte', { request, cookies });
		redirect(303, rundenAdresse(runde, ich));
	}
	if (!loginMoeglich()) redirect(303, rundenAdresse(runde));
	schickeZuSteam(url.origin, cookies, runde);
};
