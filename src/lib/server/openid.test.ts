import { describe, expect, it } from 'vitest';
import { anmeldeAdresse, behaupteteSteamid } from './openid.js';

const zurueck = 'https://pokale.test/login/zurueck?status=abc';
const echt = {
	'openid.ns': 'http://specs.openid.net/auth/2.0',
	'openid.mode': 'id_res',
	'openid.op_endpoint': 'https://steamcommunity.com/openid/login',
	'openid.claimed_id': 'https://steamcommunity.com/openid/id/76561197960287930',
	'openid.identity': 'https://steamcommunity.com/openid/id/76561197960287930',
	'openid.return_to': zurueck,
	'openid.response_nonce': '2026-12-16T12:00:00Zxyz',
	'openid.signed': 'signed,op_endpoint,claimed_id,identity,return_to,response_nonce,assoc_handle',
	'openid.sig': 'x'
};
const pruefe = (aenderung: Record<string, string>) =>
	behaupteteSteamid(new URLSearchParams({ ...echt, ...aenderung }), zurueck);

describe('Steam-Anmeldung', () => {
	it('liest die SteamID', () => expect(pruefe({})).toBe('76561197960287930'));

	const fremd = 'https://example.org/openid/id/76561197960287930';
	it.each([
		['fremder Anbieter', { 'openid.op_endpoint': 'https://example.org/openid/login' }],
		['für eine andere Seite ausgestellt', { 'openid.return_to': 'https://example.org/' }],
		['fremde Kennung', { 'openid.claimed_id': fremd, 'openid.identity': fremd }],
		['Kennung nicht unterschrieben', { 'openid.signed': 'op_endpoint,return_to,response_nonce' }],
		['abgebrochen', { 'openid.mode': 'cancel' }]
	])('lehnt ab: %s', (_, aenderung) => expect(pruefe(aenderung)).toBeNull());

	it('lehnt doppelte Felder ab', () => {
		const p = new URLSearchParams(echt);
		p.append('openid.claimed_id', 'https://steamcommunity.com/openid/id/76561190000000000');
		expect(behaupteteSteamid(p, zurueck)).toBeNull();
	});
	it('schickt zu Steam', () =>
		expect(new URL(anmeldeAdresse('https://pokale.test', zurueck)).hostname).toBe(
			'steamcommunity.com'
		));
});
