/** Um dieses Jahr geht es. Fürs nächste nur hier ändern. */
export const JAHR = 2026;
export const HOECHSTENS = 12;
export const STEAMID = /^7656119\d{10}$/;

/** Wimpelfarben, alle dunkel genug für weiße Schrift. */
export const FARBEN = [
	'#b92d24',
	'#1f5fa8',
	'#7a3b8f',
	'#b3540f',
	'#0f7470',
	'#a82a63',
	'#4b5a12',
	'#4a4fb0',
	'#7c5a10',
	'#2f6d3a',
	'#8a3b2a',
	'#4d5b66'
];

/** Die SteamIDs aus `?p=…&p=…`, ohne Doppelte und Unsinn. */
export const leseRunde = (suche: URLSearchParams): string[] =>
	[...new Set(suche.getAll('p'))].filter((id) => STEAMID.test(id)).slice(0, HOECHSTENS);

/** Ist da noch Platz für jemanden, der noch nicht dabei ist? */
export const trittBei = (runde: string[], wer: string): boolean =>
	!runde.includes(wer) && runde.length < HOECHSTENS;

/**
 * Die Adresse einer Runde, auf Wunsch mit jemandem mehr. `neu` sagt der Seite, dass gerade jemand
 * beigetreten ist; in einer vollen Runde bleibt alles, wie es war.
 */
export function rundenAdresse(runde: string[], dazu?: string): string {
	const passt = dazu !== undefined && trittBei(runde, dazu);
	const alle = passt ? [...runde, dazu] : runde;
	return `/runde?${alle.map((id) => `p=${id}`).join('&')}${passt ? '&neu' : ''}`;
}
