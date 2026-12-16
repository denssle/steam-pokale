import { schickeZuSteam } from '#lib/server/anmeldung.js';

export const GET = ({ url, cookies }) => schickeZuSteam(url.origin, cookies);
