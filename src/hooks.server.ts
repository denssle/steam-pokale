import type { RequestEvent } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { besucher, imNamenVon } from '#lib/server/abruf.js';
import { leseSitzung } from '#lib/server/sitzung.js';

/** Der letzte Eintrag stammt vom nginx davor, alles andere kann sich jeder selbst ausdenken. */
function adresse(event: RequestEvent): string {
	const weitergereicht = event.request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim();
	if (weitergereicht) return weitergereicht;
	try {
		return event.getClientAddress();
	} catch {
		return 'unbekannt';
	}
}

export const handle: Handle = ({ event, resolve }) =>
	imNamenVon(besucher(leseSitzung(event.cookies), adresse(event)), () => resolve(event));
