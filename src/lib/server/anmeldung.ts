import { redirect, type Cookies } from '@sveltejs/kit';
import { anmeldeAdresse } from './openid.js';
import { beginneAnmeldung, type Ziel } from './sitzung.js';

/** Los zur Anmeldung. Danach geht es zum Ziel, ohne eines zu den Freunden. */
export function schickeZuSteam(origin: string, cookies: Cookies, ziel?: Ziel): never {
	const status = beginneAnmeldung(cookies, ziel);
	redirect(302, anmeldeAdresse(origin, `${origin}/login/zurueck?status=${status}`), {
		external: ['https://steamcommunity.com']
	});
}
