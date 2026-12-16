import { redirect } from '@sveltejs/kit';
import { alleTage, EREIGNISSE, stelleZaehlen, zaehltNicht } from '#lib/server/chronik.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ cookies }) => {
	const tage = alleTage();
	return {
		tage: tage.slice(0, 31),
		summe: Object.fromEntries(
			EREIGNISSE.map((e) => [e, tage.reduce((n, t) => n + t[e], 0)])
		) as Record<(typeof EREIGNISSE)[number], number>,
		seit: tage.at(-1)?.tag ?? null,
		ausgenommen: zaehltNicht(cookies)
	};
};

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		stelleZaehlen(cookies, (await request.formData()).get('mitzaehlen') === 'ja');
		redirect(303, '/chronik');
	}
};
