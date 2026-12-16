import { frage } from './abruf.js';

// Anmeldung über Steam (OpenID 2.0). Steam bestätigt dabei nur die SteamID,
// Zugriff auf das Konto bekommen wir nicht.
const ANBIETER = 'https://steamcommunity.com/openid/login';
const NS = 'http://specs.openid.net/auth/2.0';

export function anmeldeAdresse(origin: string, rueckkehr: string): string {
	const wahl = `${NS}/identifier_select`;
	return `${ANBIETER}?${new URLSearchParams({
		'openid.ns': NS,
		'openid.mode': 'checkid_setup',
		'openid.return_to': rueckkehr,
		'openid.realm': origin,
		'openid.identity': wahl,
		'openid.claimed_id': wahl
	})}`;
}

/** Prüft, was sich ohne Rückfrage prüfen lässt, und liefert die behauptete SteamID. */
export function behaupteteSteamid(antwort: URLSearchParams, rueckkehr: string): string | null {
	const feld = (name: string) => antwort.get(`openid.${name}`) ?? '';
	const signiert = feld('signed').split(',');
	const passt =
		feld('ns') === NS &&
		feld('mode') === 'id_res' &&
		feld('op_endpoint') === ANBIETER &&
		feld('return_to') === rueckkehr &&
		feld('identity') === feld('claimed_id') &&
		// Nur Unterschriebenes zählt, und doppelte Felder wären ein Trick.
		['op_endpoint', 'claimed_id', 'identity', 'return_to', 'response_nonce'].every((f) =>
			signiert.includes(f)
		) &&
		new Set(antwort.keys()).size === [...antwort.keys()].length;
	if (!passt) return null;
	return (
		/^https:\/\/steamcommunity\.com\/openid\/id\/(7656119\d{10})$/.exec(feld('claimed_id'))?.[1] ??
		null
	);
}

/** Lässt sich die Anmeldung von Steam bestätigen. null: nicht echt. */
export async function pruefeAnmeldung(
	antwort: URLSearchParams,
	rueckkehr: string
): Promise<string | null> {
	const steamid = behaupteteSteamid(antwort, rueckkehr);
	if (!steamid) return null;
	const rueckfrage = new URLSearchParams(
		[...antwort].filter(([name]) => name.startsWith('openid.'))
	);
	rueckfrage.set('openid.mode', 'check_authentication');
	const bestaetigung = await frage(ANBIETER, { method: 'POST', body: rueckfrage });
	if (!bestaetigung.ok) throw new Error(`Steam-Anmeldung: HTTP ${bestaetigung.status}`);
	return /^is_valid:true$/m.test(await bestaetigung.text()) ? steamid : null;
}
