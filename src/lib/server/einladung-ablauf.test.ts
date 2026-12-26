import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Cookies } from '@sveltejs/kit';

vi.mock('$app/env/private', () => ({ STEAM_API_KEY: 'GEHEIM' }));
const { POST: anlegen } = await import('../../routes/einladung/+server.js');
const { actions } = await import('../../routes/einladung/[kennung]/+page.server.js');
const { GET: zurueck } = await import('../../routes/login/zurueck/+server.js');
const { starteSitzung } = await import('./sitzung.js');
const { einladungen } = await import('./einladungen.js');

const O = 'https://pokale.test';
const id = (n: number) => `765611979602879${30 + n}`;
const [ICH, ANNA, BEN] = [id(0), id(1), id(2)];

/** Ein Browser mit eigenen Cookies */
const browser = (wer?: string) => {
	const glas = new Map<string, string>();
	const cookies = {
		get: (k: string) => glas.get(k),
		set: (k: string, v: string) => void glas.set(k, v),
		delete: (k: string) => void glas.delete(k)
	} as unknown as Cookies;
	if (wer) starteSitzung(cookies, wer);
	return cookies;
};
/** Ruft auf und liefert das Weiterleitungsziel oder den Status eines `fail`/`error`. */
const ruf = async (
	wie: unknown,
	cookies: Cookies,
	adresse: string,
	params: Record<string, string> = {},
	felder: Record<string, string> = {}
): Promise<string | number> => {
	const request = new Request(adresse, { method: 'POST', body: new URLSearchParams(felder) });
	try {
		const r = await (wie as (e: unknown) => unknown)({
			url: new URL(adresse),
			cookies,
			request,
			params,
			locals: { sprache: 'de' }
		});
		return (r as { status: number }).status;
	} catch (r) {
		const x = r as { location?: string; status: number };
		return x.location ?? x.status;
	}
};
const vonSteam = (hin: string) => {
	const ziel = new URL(new URL(hin).searchParams.get('openid.return_to')!);
	const wer = `https://steamcommunity.com/openid/id/${BEN}`;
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
const kennung = (ziel: string | number) => String(ziel).replace('/einladung/', '');

beforeEach(() => {
	vi.stubGlobal('fetch', async () => new Response('is_valid:true\n'));
});

describe('Offene Einladung', () => {
	it('legt man angemeldet aus einer Runde an, samt Jahr', async () => {
		const ziel = await ruf(anlegen, browser(ICH), `${O}/einladung?p=${ANNA}&j=2024`);
		expect(ziel).toMatch(/^\/einladung\/[\w-]{16}$/);
		expect(einladungen.hole(kennung(ziel))).toMatchObject({ leute: [ANNA, ICH], jahr: 2024 });
	});
	it('nimmt auch das Formular der Freundesseite', async () => {
		const ziel = await ruf(anlegen, browser(ICH), `${O}/einladung`, {}, { p: ANNA, j: '2026' });
		expect(einladungen.hole(kennung(ziel))?.leute).toEqual([ANNA, ICH]);
	});
	it('legt niemand ohne Anmeldung an', async () => {
		expect(await ruf(anlegen, browser(), `${O}/einladung?p=${ANNA}`)).toBe('/');
	});
	it('lässt angemeldet mit einem Klick beitreten, der Link bleibt derselbe', async () => {
		const k = einladungen.lege(ICH, [], 2026)!;
		const adresse = `${O}/einladung/${k}?/beitreten`;
		expect(await ruf(actions.beitreten, browser(ANNA), adresse, { kennung: k })).toBe(
			`/einladung/${k}`
		);
		expect(einladungen.hole(k)?.leute).toEqual([ICH, ANNA]);
	});
	it('führt ohne Anmeldung über Steam zurück in die Einladung', async () => {
		const k = einladungen.lege(ICH, [], 2026)!;
		const b = browser();
		const hin = String(
			await ruf(actions.beitreten, b, `${O}/einladung/${k}?/beitreten`, { kennung: k })
		);
		expect(new URL(hin).hostname).toBe('steamcommunity.com');
		expect(hin).not.toContain(k);
		expect(await ruf(zurueck, b, vonSteam(hin))).toBe(`/einladung/${k}`);
		expect(einladungen.hole(k)?.leute).toEqual([ICH, BEN]);
	});
	it('lässt nur den Ersteller andere entfernen, austreten darf jeder', async () => {
		const k = einladungen.lege(ICH, [ANNA, BEN], 2026)!;
		const raus = (wer: string, von: string) =>
			ruf(
				actions.rausnehmen,
				browser(von),
				`${O}/einladung/${k}?/rausnehmen`,
				{ kennung: k },
				{ wer }
			);
		expect(await raus(BEN, ANNA)).toBe(403);
		expect(await raus(ANNA, ANNA)).toBe(`/einladung/${k}`);
		expect(await raus(BEN, ICH)).toBe(`/einladung/${k}`);
		expect(await raus(ICH, ICH)).toBe('/freunde');
		expect(einladungen.hole(k)).toBeUndefined();
	});
	it('lässt nur den Ersteller einen Namen vergeben', async () => {
		const k = einladungen.lege(ICH, [ANNA], 2026)!;
		const nenne = (von: string, name: string) =>
			ruf(
				actions.benennen,
				browser(von),
				`${O}/einladung/${k}?/benennen`,
				{ kennung: k },
				{ name }
			);
		expect(await nenne(ANNA, 'Übernahme')).toBe(403);
		expect(await nenne(ICH, 'Stammtisch')).toBe(`/einladung/${k}`);
		expect(einladungen.hole(k)?.name).toBe('Stammtisch');
	});
	it('meldet verfallene und ausgedachte Einladungen als weg', async () => {
		for (const k of ['AAAAAAAAAAAAAAAA', '../../etc'])
			expect(await ruf(actions.beitreten, browser(ANNA), `${O}/einladung/x`, { kennung: k })).toBe(
				410
			);
	});
});
