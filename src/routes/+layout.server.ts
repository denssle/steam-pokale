import { leseSitzung } from '#lib/server/sitzung.js';
import { loginMoeglich } from '#lib/server/steam.js';
import { istSprache } from '#lib/texte/index.js';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ cookies, locals, url }) => {
	// url anfassen, damit der Anmeldestand bei jedem Seitenwechsel neu geprüft wird.
	void url.href;
	const geteilt = url.searchParams.get('sprache');
	return {
		sprache: locals.sprache,
		/** Sprache der Link-Vorschau, siehe `teilbar` */
		vorschau: istSprache(geteilt) ? geteilt : locals.sprache,
		login: loginMoeglich(),
		angemeldet: leseSitzung(cookies) !== null
	};
};
