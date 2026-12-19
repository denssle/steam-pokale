import { randomBytes } from 'node:crypto';
import { dev } from '$app/env';
import type { Cookies } from '@sveltejs/kit';
import { JAHRE, STEAMID } from '#lib/runde.js';

// Sitzungen nur im Arbeitsspeicher: Nach einem Neustart meldet man sich eben noch mal an.
const COOKIE = 'sitzung';
const STATUS = 'anmeldung';
const DAUER_S = 12 * 3600;
const sitzungen = new Map<string, { steamid: string; bis: number }>();

const optionen = (maxAge: number) =>
	({ path: '/', httpOnly: true, sameSite: 'lax', secure: !dev, maxAge }) as const;
export const zufall = () => randomBytes(32).toString('base64url');

/** Bindet die Anmeldung an diesen Browser, damit niemand anderen seine unterschiebt. */
export function beginneAnmeldung(cookies: Cookies, runde: string[], jahr: number): string {
	const status = zufall();
	// Die Runde wartet mit im Cookie, Steam braucht sie nicht zu kennen.
	cookies.set(STATUS, [status, jahr, ...runde].join('.'), optionen(600));
	return status;
}

export function beendeAnmeldung(cookies: Cookies): {
	status: string;
	runde: string[];
	jahr: number | undefined;
} {
	const [status, ...rest] = (cookies.get(STATUS) ?? '').split('.');
	cookies.delete(STATUS, { path: '/' });
	return {
		status,
		runde: rest.filter((id) => STEAMID.test(id)),
		jahr: JAHRE.find((j) => rest.includes(String(j)))
	};
}

export function starteSitzung(cookies: Cookies, steamid: string): void {
	const token = zufall();
	sitzungen.set(token, { steamid, bis: Date.now() + DAUER_S * 1000 });
	setTimeout(() => sitzungen.delete(token), DAUER_S * 1000).unref();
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
