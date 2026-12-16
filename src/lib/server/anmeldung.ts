import { redirect, type Cookies } from '@sveltejs/kit';
import { anmeldeAdresse } from './openid.js';
import { beginneAnmeldung } from './sitzung.js';

/** Los zur Anmeldung. Mit `runde` geht es danach dorthin zurück, sonst zu den Freunden. */
export function schickeZuSteam(origin: string, cookies: Cookies, runde: string[] = []): never {
	const status = beginneAnmeldung(cookies, runde);
	redirect(302, anmeldeAdresse(origin, `${origin}/login/zurueck?status=${status}`), {
		external: ['https://steamcommunity.com']
	});
}
