import { zaehle } from '#lib/server/chronik.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ url, request, cookies }) => {
	const fehlgeschlagen = url.searchParams.get('anmeldung') === 'fehlgeschlagen';
	zaehle('start', { request, cookies });
	return { fehlgeschlagen };
};
