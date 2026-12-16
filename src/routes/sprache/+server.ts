import { redirect } from '@sveltejs/kit';
import { merkeSprache } from '#lib/server/sprache.js';
import { istSprache } from '#lib/texte/index.js';

export const POST = async ({ request, cookies, url }) => {
	const daten = await request.formData();
	const sprache = daten.get('sprache');
	if (istSprache(sprache)) merkeSprache(cookies, sprache);

	// Zurück auf die Seite von eben, aber nie auf eine fremde.
	let ziel = '/';
	try {
		const wunsch = new URL(String(daten.get('zurueck') ?? '/'), url.origin);
		if (wunsch.origin === url.origin && !wunsch.pathname.startsWith('//'))
			ziel = wunsch.pathname + wunsch.search;
	} catch {
		// Unsinn im Feld: ab auf die Startseite.
	}
	redirect(303, ziel);
};
