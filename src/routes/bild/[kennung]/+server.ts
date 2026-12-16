import { meldung } from '#lib/server/abruf.js';
import { BILDKENNUNG, holeBild } from '#lib/server/bilder.js';

/** Reicht Profilbilder durch, damit der Browser der Besucher nie selbst mit Steam spricht. */
export const GET = async ({ params }) => {
	if (!BILDKENNUNG.test(params.kennung)) return new Response(null, { status: 404 });
	try {
		const bild = await holeBild(params.kennung);
		if (!bild) return new Response(null, { status: 404 });
		return new Response(bild, {
			headers: {
				'content-type': 'image/jpeg',
				'x-content-type-options': 'nosniff',
				'cache-control': 'private, max-age=3600'
			}
		});
	} catch (fehler) {
		console.error('Profilbild:', meldung(fehler));
		return new Response(null, { status: 502, headers: { 'cache-control': 'no-store' } });
	}
};
