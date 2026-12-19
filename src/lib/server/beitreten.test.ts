import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Cookies } from '@sveltejs/kit';

vi.mock('$app/env/private', () => ({ STEAM_API_KEY: 'GEHEIM' }));
const { GET: beitreten } = await import('../../routes/beitreten/+server.js');
const { GET: zurueck } = await import('../../routes/login/zurueck/+server.js');
const { starteSitzung } = await import('./sitzung.js');

const O = 'https://pokale.test';
const id = (n: number) => `765611979602879${30 + n}`;
const [ICH, ANNA, BEN] = [id(0), id(1), id(2)];

let glas: Map<string, string>;
let cookies: Cookies;
const ruf = async (wie: unknown, adresse: string): Promise<string> => {
	try {
		await (wie as (e: unknown) => unknown)({
			url: new URL(adresse),
			cookies,
			request: new Request(adresse)
		});
	} catch (r) {
		return (r as { location: string }).location;
	}
	throw new Error('keine Weiterleitung');
};
/** Was Steam nach der Anmeldung an uns zurückgibt */
const vonSteam = (hin: string) => {
	const ziel = new URL(new URL(hin).searchParams.get('openid.return_to')!);
	const wer = `https://steamcommunity.com/openid/id/${ICH}`;
	const felder = {
		ns: 'http://specs.openid.net/auth/2.0',
		mode: 'id_res',
		op_endpoint: 'https://steamcommunity.com/openid/login',
		claimed_id: wer,
		identity: wer,
		return_to: ziel.href,
		response_nonce: 'n',
		signed: 'op_endpoint,claimed_id,identity,return_to,response_nonce',
		sig: 'x'
	};
	for (const [k, v] of Object.entries(felder)) ziel.searchParams.set(`openid.${k}`, v);
	return ziel.href;
};

beforeEach(() => {
	glas = new Map();
	cookies = {
		get: (k: string) => glas.get(k),
		set: (k: string, v: string) => void glas.set(k, v),
		delete: (k: string) => void glas.delete(k)
	} as unknown as Cookies;
	vi.stubGlobal('fetch', async () => new Response('is_valid:true\n'));
});
afterEach(() => vi.unstubAllGlobals());

describe('Beitreten', () => {
	it('geht angemeldet sofort', async () => {
		starteSitzung(cookies, ICH);
		expect(await ruf(beitreten, `${O}/beitreten?p=${ANNA}&p=${BEN}`)).toBe(
			`/runde?p=${ANNA}&p=${BEN}&p=${ICH}&j=2026&neu`
		);
	});
	it('führt über Steam zurück in dieselbe Runde', async () => {
		const hin = await ruf(beitreten, `${O}/beitreten?p=${ANNA}&p=${BEN}`);
		expect(new URL(hin).hostname).toBe('steamcommunity.com');
		// Steam erfährt nicht, um welche Runde es geht.
		expect(hin).not.toContain(ANNA);
		expect(await ruf(zurueck, vonSteam(hin))).toBe(`/runde?p=${ANNA}&p=${BEN}&p=${ICH}&j=2026&neu`);
	});
	it('behält das Jahr, auch über den Umweg zu Steam', async () => {
		const hin = await ruf(beitreten, `${O}/beitreten?p=${ANNA}&j=2023`);
		expect(await ruf(zurueck, vonSteam(hin))).toBe(`/runde?p=${ANNA}&p=${ICH}&j=2023&neu`);
		starteSitzung(cookies, ICH);
		expect(await ruf(beitreten, `${O}/beitreten?p=${ANNA}&j=2023`)).toBe(
			`/runde?p=${ANNA}&p=${ICH}&j=2023&neu`
		);
	});
	it('nimmt ohne oder mit unsinnigem Jahr das neueste', async () => {
		starteSitzung(cookies, ICH);
		for (const j of ['', '&j=2019', '&j=abc'])
			expect(await ruf(beitreten, `${O}/beitreten?p=${ANNA}${j}`)).toBe(
				`/runde?p=${ANNA}&p=${ICH}&j=2026&neu`
			);
	});
	it('führt ohne Runde zu den Freunden', async () => {
		const { GET: login } = await import('../../routes/login/+server.js');
		expect(await ruf(zurueck, vonSteam(await ruf(login, `${O}/login`)))).toBe('/freunde');
	});
	it('trägt niemanden doppelt ein', async () => {
		starteSitzung(cookies, ICH);
		expect(await ruf(beitreten, `${O}/beitreten?p=${ICH}&p=${ANNA}`)).toBe(
			`/runde?p=${ICH}&p=${ANNA}&j=2026`
		);
	});
	it('wirft aus einer vollen Runde niemanden raus', async () => {
		starteSitzung(cookies, ICH);
		const voll = Array.from({ length: 12 }, (_, i) => `p=${id(i + 1)}`).join('&');
		expect(await ruf(beitreten, `${O}/beitreten?${voll}`)).toBe(`/runde?${voll}&j=2026`);
	});
	it('lässt Unsinn in der Adresse weg', async () => {
		starteSitzung(cookies, ICH);
		expect(await ruf(beitreten, `${O}/beitreten?p=//boese.example&p=${ANNA}`)).toBe(
			`/runde?p=${ANNA}&p=${ICH}&j=2026&neu`
		);
	});
});
