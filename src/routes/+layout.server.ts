import { leseSitzung } from '#lib/server/sitzung.js';
import { loginMoeglich } from '#lib/server/steam.js';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ cookies, locals, url }) => {
	// url anfassen, damit der Stand bei jedem Seitenwechsel neu geprüft wird.
	void url.href;
	return {
		sprache: locals.sprache,
		login: loginMoeglich(),
		angemeldet: leseSitzung(cookies) !== null
	};
};
