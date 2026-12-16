import { describe, expect, it } from 'vitest';
import {
	aehnlichkeit,
	gemeinsameSpiele,
	genannteSpiele,
	paare,
	REGELN,
	spielezahl,
	vergebePokale
} from './pokale.js';
import { TEXTE } from './texte/index.js';
import { Bremse } from './server/bremse.js';
import { TESTRUNDE } from './testrunde.js';
import { wandleUm } from './server/umwandeln.js';

const leer = wandleUm('leer', 'Leer', {});
const [schorsch, biggi] = TESTRUNDE;
const pokal = (id: string, runde = TESTRUNDE) =>
	vergebePokale(runde, {}, 2026, TEXTE.de).find((p) => p.id === id);

describe('Pokale', () => {
	it('gehen an den höchsten Wert', () => {
		expect(pokal('vollzeit')?.gewinner.map((g) => g.steamid)).toEqual(['test-1']);
		expect(pokal('probiert')?.gewinner.map((g) => g.steamid)).toEqual(['test-3']);
	});
	it('werden bei Gleichstand geteilt', () => {
		const zwilling = { ...biggi, steamid: 'zwilling' };
		expect(pokal('erfolge', [...TESTRUNDE, zwilling])?.gewinner).toHaveLength(2);
	});
	it('gibt es nicht allein, nicht für alle gleichzeitig und nicht für null', () => {
		expect(vergebePokale([schorsch], {}, 2026, TEXTE.de)).toEqual([]);
		expect(vergebePokale([schorsch, { ...schorsch, steamid: 'x' }], {}, 2026, TEXTE.de)).toEqual(
			[]
		);
		expect(vergebePokale([leer, { ...leer, steamid: 'y' }], {}, 2026, TEXTE.de)).toEqual([]);
	});
	it.each(['de', 'en'] as const)('haben lesbare Begründungen ohne NaN (%s)', (sprache) => {
		const alle = vergebePokale([...TESTRUNDE, leer], {}, 2026, TEXTE[sprache]);
		expect(alle).toHaveLength(REGELN.length);
		for (const g of alle.flatMap((p) => p.gewinner))
			expect(g.begruendung).not.toMatch(/NaN|undefined|null|Infinity/);
	});
	it('nennt bei wenig Spielzeit keine „0 Arbeitswochen“', () => {
		const text = (stunden: number) =>
			pokal('vollzeit', [{ ...leer, steamid: 'x', sekunden: stunden * 3600 }, leer])?.gewinner[0]
				.begruendung;
		expect(text(15)).toContain('Nicht mal eine halbe Arbeitswoche');
		expect(text(40)).toContain('Das ist eine Arbeitswoche');
		expect(text(80)).toContain('Das sind 2 Arbeitswochen');
	});
	it('gibt es nicht für gerundet null Prozent', () => {
		const mit = (anteilLinux: number) => [{ ...leer, steamid: 'x', anteilLinux }, leer];
		expect(pokal('linux', mit(0.003))).toBeUndefined();
		expect(pokal('linux', mit(0.01))).toBeDefined();
	});
	it('kennen Badges aus dem Rückblick', () => {
		const mit = (badges_earned: number) =>
			wandleUm(`b${badges_earned}`, 'B', { playtime_stats: { by_numbers: { badges_earned } } });
		expect(pokal('badges', [mit(3), mit(7), leer])?.gewinner).toEqual([
			{ steamid: 'b7', begruendung: expect.stringContaining('7 Badges') }
		]);
	});
	it('zählen Demos nicht als Spiele', () => {
		const demos = biggi.spiele.map((s) => ({ ...s, demo: true }));
		expect(spielezahl({ ...biggi, spiele: [...schorsch.spiele, ...demos] })).toBe(4);
	});
	it('kennen vorher alle Spiele, die sie nennen', () => {
		const namen = Object.fromEntries(genannteSpiele(TESTRUNDE, 2026).map((id) => [id, 'Name']));
		for (const g of vergebePokale(TESTRUNDE, namen, 2026, TEXTE.de).flatMap((p) => p.gewinner))
			expect(g.begruendung).not.toContain('Spiel Nr.');
	});
});

describe('Vergleich', () => {
	it('Ähnlichkeit: mit sich selbst 1, ohne Daten 0', () => {
		expect(aehnlichkeit(biggi, biggi)).toBeCloseTo(1);
		expect(aehnlichkeit(biggi, leer)).toBe(0);
		expect(paare([...TESTRUNDE, leer])).toHaveLength(3);
	});
	it('findet gemeinsame Monate', () => {
		const spiele = gemeinsameSpiele(TESTRUNDE);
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

describe('Bremse', () => {
	it('lässt nur so viel durch wie erlaubt und öffnet nach dem Fenster wieder', () => {
		const bremse = new Bremse(1000);
		expect([0, 1, 2].map((t) => bremse.frei('a', 2, t))).toEqual([true, true, false]);
		expect(bremse.frei('b', 2, 3)).toBe(true);
		expect(bremse.frei('a', 2, 1000)).toBe(true);
	});
});
