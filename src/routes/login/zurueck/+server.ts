import { redirect } from '@sveltejs/kit';
import { rundenAdresse } from '#lib/runde.js';
import { meldung } from '#lib/server/abruf.js';
import { pruefeAnmeldung } from '#lib/server/openid.js';
import { beendeAnmeldung, starteSitzung } from '#lib/server/sitzung.js';

export const GET = async ({ url, cookies }) => {
	const { status, runde } = beendeAnmeldung(cookies);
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
	redirect(303, runde.length ? rundenAdresse(runde, steamid) : '/freunde');
};
