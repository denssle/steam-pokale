import { dev } from '$app/env';
import type { Cookies } from '@sveltejs/kit';
import { waehleSprache, type Sprache } from '#lib/texte/index.js';

const COOKIE = 'sprache';

export const leseSprache = (cookies: Cookies, akzeptiert: string | null): Sprache =>
	waehleSprache(cookies.get(COOKIE), akzeptiert);

export const merkeSprache = (cookies: Cookies, sprache: Sprache) =>
	cookies.set(COOKIE, sprache, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		secure: !dev,
		maxAge: 365 * 24 * 3600
	});
