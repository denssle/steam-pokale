import { redirect } from '@sveltejs/kit';
import { anmeldeAdresse } from '#lib/server/openid.js';
import { beginneAnmeldung } from '#lib/server/sitzung.js';

export const GET = ({ url, cookies }) => {
	const status = beginneAnmeldung(cookies);
	redirect(302, anmeldeAdresse(url.origin, `${url.origin}/login/zurueck?status=${status}`), {
		external: ['https://steamcommunity.com']
	});
};
