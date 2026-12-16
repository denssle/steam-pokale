import { fail, redirect } from '@sveltejs/kit';
import { HOECHSTENS } from '#lib/runde.js';
import { leseSitzung } from '#lib/server/sitzung.js';
import { findeSteamid, loginMoeglich } from '#lib/server/steam.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ url, cookies }) => ({
	login: loginMoeglich(),
	angemeldet: leseSitzung(cookies) !== null,
	fehlgeschlagen: url.searchParams.get('anmeldung') === 'fehlgeschlagen'
});

export const actions: Actions = {
	default: async ({ request }) => {
		const daten = await request.formData();
		const teile = daten
			.getAll('wer')
			.flatMap((w) => String(w).split(/[\s,;]+/))
			.filter(Boolean);
		const eingabe = teile.join('\n').slice(0, 4000);

		if (!teile.length) return fail(400, { eingabe, meldung: 'Da fehlt noch mindestens ein Link.' });
		if (teile.length > HOECHSTENS)
			return fail(400, {
				eingabe,
				meldung: `Mehr als ${HOECHSTENS} Leute passen nicht an den Stammtisch.`
			});

		const ergebnisse = await Promise.allSettled(teile.map(findeSteamid));
		if (ergebnisse.some((e) => e.status === 'rejected'))
			return fail(502, {
				eingabe,
				meldung: 'Steam antwortet gerade nicht. Versuch es gleich noch mal.'
			});
		const ids = ergebnisse.map((e) => (e.status === 'fulfilled' ? e.value : null));
		const unbekannt = teile.filter((_, i) => !ids[i]);
		if (unbekannt.length)
			return fail(400, {
				eingabe,
				meldung: `Damit findet Steam niemanden: ${unbekannt.join(', ')}`
			});

		const suche = new URLSearchParams([...new Set(ids)].map((id) => ['p', id!]));
		redirect(303, `/runde?${suche}`);
	}
};
