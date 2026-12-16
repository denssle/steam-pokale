import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ url }) => ({
	fehlgeschlagen: url.searchParams.get('anmeldung') === 'fehlgeschlagen'
});
