import { describe, expect, it } from 'vitest';
import { aehnlichkeit, gemeinsameSpiele, paare, REGELN, vergebePokale } from './pokale.js';
import { Bremse } from './server/bremse.js';
import { leseVerweis } from './server/eingabe.js';
import { DEMO } from './server/demo.js';
import { wandleUm } from './server/umwandeln.js';

const leer = wandleUm('leer', 'Leer', {});
const [schorsch, biggi] = DEMO;
const pokal = (id: string, runde = DEMO) => vergebePokale(runde, {}, 2026).find((p) => p.id === id);

describe('Pokale', () => {
	it('gehen an den höchsten Wert', () => {
		expect(pokal('vollzeit')?.gewinner.map((g) => g.steamid)).toEqual(['demo-1']);
		expect(pokal('probiert')?.gewinner.map((g) => g.steamid)).toEqual(['demo-3']);
	});
	it('werden bei Gleichstand geteilt', () => {
		const zwilling = { ...biggi, steamid: 'zwilling' };
		expect(pokal('erfolge', [...DEMO, zwilling])?.gewinner).toHaveLength(2);
	});
	it('gibt es nicht allein, nicht für alle gleichzeitig und nicht für null', () => {
		expect(vergebePokale([schorsch], {}, 2026)).toEqual([]);
		expect(vergebePokale([schorsch, { ...schorsch, steamid: 'x' }], {}, 2026)).toEqual([]);
		expect(vergebePokale([leer, { ...leer, steamid: 'y' }], {}, 2026)).toEqual([]);
	});
	it('haben lesbare Begründungen ohne NaN', () => {
		const alle = vergebePokale([...DEMO, leer], {}, 2026);
		expect(alle).toHaveLength(REGELN.length);
		for (const g of alle.flatMap((p) => p.gewinner))
			expect(g.begruendung).not.toMatch(/NaN|undefined|null|Infinity/);
	});
});

describe('Vergleich', () => {
	it('Ähnlichkeit: mit sich selbst 1, ohne Daten 0', () => {
		expect(aehnlichkeit(biggi, biggi)).toBeCloseTo(1);
		expect(aehnlichkeit(biggi, leer)).toBe(0);
		expect(paare([...DEMO, leer])).toHaveLength(3);
	});
	it('findet gemeinsame Monate', () => {
		const spiele = gemeinsameSpiele(DEMO);
		expect(spiele.find((s) => s.appid === 548430)?.monate).toEqual([3]);
		expect(spiele.find((s) => s.appid === 413150)?.monate).toEqual([]);
		expect(spiele.find((s) => s.appid === 440)).toBeUndefined();
	});
});

describe('Umwandeln', () => {
	it('nimmt exakte Zeiten, sonst den Anteil', () => {
		const r = wandleUm('1', 'A', {
			playtime_stats: {
				total_stats: {
					total_playtime_seconds: 10_000,
					linux_playtime_percentagex100: 500,
					deck_playtime_percentagex100: 250
				},
				games: [{ appid: 1, stats: { total_playtime_seconds: 7_777 } }],
				game_summary: [
					{ appid: 1, total_playtime_percentagex100: 7_700 },
					{ appid: 2, total_playtime_percentagex100: 100, rtime_release_date: 1204704000 }
				]
			}
		});
		expect(r.spiele.map((s) => s.sekunden)).toEqual([7_777, 100]);
		expect(r.spiele[1].erschienen).toBe(2008);
		expect(r.anteilLinux).toBeCloseTo(0.075);
	});
});

describe('Eingabe', () => {
	const id = '76561197960287930';
	it.each([
		[id, 'steamid', id],
		['https://s.team/y26/abcdefg?l=german', 'kurzcode', 'abcdefg'],
		['s.team/y26/abc-defg', 'kurzcode', 'abc-defg'],
		[`https://store.steampowered.com/replay/${id}/2026`, 'steamid', id],
		[`https://steamcommunity.com/profiles/${id}/`, 'steamid', id],
		['https://steamcommunity.com/id/gabelogannewell', 'profilname', 'gabelogannewell'],
		['gabelogannewell', 'profilname', 'gabelogannewell']
	])('erkennt %s', (text, art, wert) => {
		expect(leseVerweis(text)).toEqual({ art, wert });
	});
	it.each([
		'',
		'https://example.org/id/wer',
		'https://s.team.example.org/y26/abcdefg',
		'https://steamcommunity.com/id/..%2Fboese',
		'http://localhost:3000/replay/76561197960287930'
	])('lehnt %s ab', (text) => {
		expect(leseVerweis(text)).toBeNull();
	});
});

describe('Bremse', () => {
	it('lässt nur so viel durch wie erlaubt und öffnet nach dem Fenster wieder', () => {
		const bremse = new Bremse(2, 1000);
		expect([bremse.frei(0), bremse.frei(1), bremse.frei(2)]).toEqual([true, true, false]);
		expect(bremse.frei(1000)).toBe(true);
	});
});
