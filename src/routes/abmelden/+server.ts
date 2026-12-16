import { redirect } from '@sveltejs/kit';
import { beendeSitzung } from '#lib/server/sitzung.js';

export const POST = ({ cookies }) => {
	beendeSitzung(cookies);
	redirect(303, '/');
};
