/** Was jemand ins Feld kopiert hat, ohne dass wir Steam schon gefragt hätten. */
export type Verweis =
	| { art: 'steamid'; wert: string }
	| { art: 'kurzcode'; wert: string }
	| { art: 'profilname'; wert: string };

export const STEAMID = /^7656119\d{10}$/;

/**
 * Erkennt Replay-Links, Profil-Links, SteamIDs und Profilnamen.
 * Zurück kommt nur der geprüfte Kern; die Adressen für Abrufe bauen wir selbst,
 * damit niemand den Server auf fremde Ziele schicken kann.
 */
export function leseVerweis(text: string): Verweis | null {
	const t = text.trim();
	if (STEAMID.test(t)) return { art: 'steamid', wert: t };
	if (/^[\w-]{2,32}$/.test(t)) return { art: 'profilname', wert: t };

	let url: URL;
	try {
		url = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`);
	} catch {
		return null;
	}
	const [erster = '', zweiter = ''] = url.pathname.split('/').filter(Boolean);

	if (url.hostname === 's.team' && /^y\d\d$/.test(erster) && /^[a-z-]{3,20}$/i.test(zweiter))
		return { art: 'kurzcode', wert: zweiter };
	if (url.hostname === 'store.steampowered.com' && erster === 'replay' && STEAMID.test(zweiter))
		return { art: 'steamid', wert: zweiter };
	if (url.hostname === 'steamcommunity.com') {
		if (erster === 'profiles' && STEAMID.test(zweiter)) return { art: 'steamid', wert: zweiter };
		if (erster === 'id' && /^[\w-]{2,32}$/.test(zweiter))
			return { art: 'profilname', wert: zweiter };
	}
	return null;
}
