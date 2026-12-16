import { randomBytes } from 'node:crypto';
import { dev } from '$app/env';
import type { Cookies } from '@sveltejs/kit';

// Sitzungen nur im Arbeitsspeicher: Nach einem Neustart meldet man sich eben noch mal an.
const COOKIE = 'sitzung';
const STATUS = 'anmeldung';
const DAUER_S = 12 * 3600;
const sitzungen = new Map<string, { steamid: string; bis: number }>();

const optionen = (maxAge: number) =>
	({ path: '/', httpOnly: true, sameSite: 'lax', secure: !dev, maxAge }) as const;
export const zufall = () => randomBytes(32).toString('base64url');

/** Bindet die Anmeldung an diesen Browser, damit niemand anderen seine unterschiebt. */
export function beginneAnmeldung(cookies: Cookies): string {
	const status = zufall();
	cookies.set(STATUS, status, optionen(600));
	return status;
}

export function beendeAnmeldung(cookies: Cookies): string | undefined {
	const status = cookies.get(STATUS);
	cookies.delete(STATUS, { path: '/' });
	return status;
}

export function starteSitzung(cookies: Cookies, steamid: string): void {
	const jetzt = Date.now();
	for (const [token, s] of sitzungen) if (s.bis < jetzt) sitzungen.delete(token);
	const token = zufall();
	sitzungen.set(token, { steamid, bis: jetzt + DAUER_S * 1000 });
	cookies.set(COOKIE, token, optionen(DAUER_S));
}

export function leseSitzung(cookies: Cookies): string | null {
	const sitzung = sitzungen.get(cookies.get(COOKIE) ?? '');
	return sitzung && sitzung.bis > Date.now() ? sitzung.steamid : null;
}

export function beendeSitzung(cookies: Cookies): void {
	sitzungen.delete(cookies.get(COOKIE) ?? '');
	cookies.delete(COOKIE, { path: '/' });
}
