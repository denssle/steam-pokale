import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('$app/env/private', () => ({ STEAM_API_KEY: 'GEHEIM' }));

const ICH = '76561197960287930';
const profilXml =
	'<steamID><![CDATA[Gabe]]></steamID><avatarMedium><![CDATA[https://avatars.fastly.steamstatic.com/c5d56249ee5d28a07db4ac9f7f60af961fab5426_medium.jpg]]></avatarMedium>';
const privat = () => new Response('{"response":{}}', { headers: { 'x-eresult': '15' } });
const offen = () => Response.json({ response: { stats: { playtime_stats: {} } } });

let abgerufen: string[];
let rueckblick: () => Response;
let profil: () => Response;
let spiele: () => Response;
// Frisch laden: Zwischenspeicher und Bremse leben im Modul.
const lade = async () => ({
	...(await import('./steam.js')),
	...(await import('./abruf.js'))
});
const zahlRueckblicke = () => abgerufen.filter((u) => u.includes('GetUserYearInReview')).length;

beforeEach(() => {
	vi.resetModules();
	vi.useFakeTimers();
	vi.spyOn(console, 'error').mockImplementation(() => {});
	abgerufen = [];
	rueckblick = offen;
	profil = () => new Response(profilXml);
	spiele = () => Response.json({ response: { store_items: [{ appid: 620, name: 'Portal 2' }] } });
	vi.stubGlobal('fetch', async (url: string) => {
		abgerufen.push(url);
		if (url.includes('GetUserYearInReview')) return rueckblick();
		if (url.includes('GetItems')) return spiele();
		if (url.includes('GetFriendList'))
			return Response.json({ friendslist: { friends: [{ steamid: ICH }] } });
		if (url.includes('GetPlayerSummaries')) return Response.json({ response: {} });
		return profil();
	});
});
afterEach(() => {
	vi.useRealTimers();
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

describe('Rückblicke', () => {
	it('fragen nach dem gewünschten Jahr und merken sich jedes für sich', async () => {
		const { holeRueckblick } = await lade();
		await holeRueckblick(ICH, 2024);
		await holeRueckblick(ICH, 2026);
		await holeRueckblick(ICH, 2024);
		expect(
			abgerufen
				.filter((u) => u.includes('GetUserYearInReview'))
				.map((u) => /year=(\d+)/.exec(u)?.[1])
		).toEqual(['2024', '2026']);
	});
	it('werden NIE mit dem API-Key abgerufen', async () => {
		const { holeRueckblick, holeFreunde } = await lade();
		await holeFreunde(ICH);
		await holeRueckblick(ICH, 2026);
		await holeRueckblick('76561197960287931', 2026, { name: 'Freund', bild: null });
		expect(zahlRueckblicke()).toBe(2);
		for (const url of abgerufen.filter((u) => u.includes('GetUserYearInReview'))) {
			expect(url).not.toContain('GEHEIM');
			expect(new URL(url).searchParams.has('key')).toBe(false);
		}
		// Gegenprobe: Der Key wäre da gewesen.
		expect(abgerufen.some((u) => u.includes('GEHEIM'))).toBe(true);
	});
	it('gelten eine Stunde', async () => {
		const { holeRueckblick } = await lade();
		await Promise.all([holeRueckblick(ICH, 2026), holeRueckblick(ICH, 2026)]);
		vi.advanceTimersByTime(59 * 60_000);
		await holeRueckblick(ICH, 2026);
		expect(zahlRueckblicke()).toBe(1);
		vi.advanceTimersByTime(60_000);
		await holeRueckblick(ICH, 2026);
		expect(zahlRueckblicke()).toBe(2);
	});
	it('„privat“ gilt für Freunde zehn Minuten, sonst nur kurz', async () => {
		rueckblick = privat;
		const { holeRueckblick } = await lade();
		expect((await holeRueckblick(ICH, 2026, { name: 'Freund', bild: null })).status).toBe('privat');
		vi.advanceTimersByTime(30_000);
		await holeRueckblick(ICH, 2026, { name: 'Freund', bild: null });
		expect(zahlRueckblicke()).toBe(1);
		rueckblick = offen;
		expect((await holeRueckblick(ICH, 2026)).status).toBe('ok');
	});
	it('merken sich keinen Ersatznamen', async () => {
		profil = () => new Response('', { status: 429 });
		const { holeRueckblick } = await lade();
		expect(await holeRueckblick(ICH, 2026)).toMatchObject({ rueckblick: { name: '' } });
		profil = () => new Response(profilXml);
		expect(await holeRueckblick(ICH, 2026)).toMatchObject({
			rueckblick: { name: 'Gabe' },
			bild: 'c5d56249ee5d28a07db4ac9f7f60af961fab5426'
		});
		expect(zahlRueckblicke()).toBe(1);
	});
	it('schreiben bei Fehlern keine SteamID ins Log', async () => {
		rueckblick = () => new Response('', { status: 500 });
		const { holeRueckblick } = await lade();
		expect((await holeRueckblick(ICH, 2026)).status).toBe('fehler');
		expect(console.error).toHaveBeenCalled();
		expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain(ICH);
	});
});

describe('Spielnamen', () => {
	it('fragen auch namenlose Spiele nicht jedes Mal neu an', async () => {
		const { holeSpielnamen } = await lade();
		expect(await holeSpielnamen([620, 99], 'de')).toEqual({ 620: 'Portal 2' });
		await holeSpielnamen([620, 99], 'de');
		expect(abgerufen).toHaveLength(1);
	});
	it('versuchen es nach einem Fehler gleich wieder', async () => {
		const gut = spiele;
		spiele = () => new Response('', { status: 503 });
		const { holeSpielnamen } = await lade();
		expect(await holeSpielnamen([620], 'de')).toEqual({});
		spiele = gut;
		expect(await holeSpielnamen([620], 'de')).toEqual({ 620: 'Portal 2' });
	});
});

describe('Spielnamen je Sprache', () => {
	it('kommen sich nicht in die Quere', async () => {
		const { holeSpielnamen } = await lade();
		await holeSpielnamen([620], 'de');
		await holeSpielnamen([620], 'en');
		expect(abgerufen.map((u) => /german|english/.exec(u)?.[0])).toEqual(['german', 'english']);
	});
});

describe('Grenze je Besucher', () => {
	it('bremst nur den, der es übertreibt', async () => {
		const { besucher, frage, imNamenVon } = await lade();
		const hole = (adresse: string, n: number) =>
			imNamenVon(besucher(null, adresse), () =>
				Promise.allSettled(Array.from({ length: n }, () => frage('https://s.team/x')))
			);
		const gierig = await hole('1.2.3.4', 500);
		expect(gierig.filter((e) => e.status === 'fulfilled')).toHaveLength(100);
		expect((await hole('5.6.7.8', 1))[0].status).toBe('fulfilled');
	});
	it('fasst IPv6-Anschlüsse zusammen', async () => {
		const { besucher } = await lade();
		const a = besucher(null, '2a01:1:2:3:aaaa::1').schluessel;
		expect(besucher(null, '2a01:1:2:3:bbbb::2').schluessel).toBe(a);
		expect(besucher(null, '::ffff:1.2.3.4').schluessel).toBe('1.2.3.4');
	});
});
