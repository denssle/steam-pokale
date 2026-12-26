import { error, redirect } from '@sveltejs/kit';
import { leseJahr, leseRunde } from '#lib/runde.js';
import { einladungen } from '#lib/server/einladungen.js';
import { leseSitzung } from '#lib/server/sitzung.js';
import { TEXTE } from '#lib/texte/index.js';

/** Macht aus einer Runde eine offene Einladung. Die Runde kommt aus der Adresse oder dem Formular. */
export const POST = async ({ url, request, cookies, locals }) => {
	const ich = leseSitzung(cookies);
	if (!ich) redirect(303, '/');
	const felder = new URLSearchParams(url.searchParams);
	for (const [k, v] of await request.formData()) if (typeof v === 'string') felder.append(k, v);
	const kennung = einladungen.lege(ich, leseRunde(felder), leseJahr(felder));
	if (!kennung) error(429, TEXTE[locals.sprache].einladung.zuViele);
	redirect(303, `/einladung/${kennung}`);
};
