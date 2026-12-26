import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Einladungen, JE_PERSON, KENNUNG } from './einladungen.js';

const id = (n: number) => `765611979602879${String(30 + n).padStart(2, '0')}`;
const [ICH, ANNA, BEN] = [id(0), id(1), id(2)];
const TAG = 24 * 3600 * 1000;
const T0 = Date.UTC(2026, 11, 20);

let ordner: string;
let datei: string;
beforeEach(() => {
	ordner = mkdtempSync(join(tmpdir(), 'einladungen-'));
	datei = join(ordner, 'einladungen.json');
});
afterEach(() => rmSync(ordner, { recursive: true, force: true }));

describe('Offene Einladungen', () => {
	it('nehmen die Runde und wer sie anlegt, mit schwer zu ratender Kennung', () => {
		const e = new Einladungen();
		const k = e.lege(ICH, [ANNA, BEN, ANNA, '//boese'], 2024, T0)!;
		expect(k).toMatch(KENNUNG);
		expect(e.hole(k, T0)).toEqual({
			ersteller: ICH,
			leute: [ANNA, BEN, ICH],
			jahr: 2024,
			zuletzt: T0
		});
		expect(e.lege(ICH, [], 2026, T0)).not.toBe(k);
	});
	it('lassen jeden einmal beitreten, höchstens zwölf', () => {
		const e = new Einladungen();
		const k = e.lege(ICH, [], 2026, T0)!;
		expect(e.tritt(k, ANNA, T0)).toBe('neu');
		expect(e.tritt(k, ANNA, T0)).toBe('schon');
		for (let i = 2; i < 12; i++) expect(e.tritt(k, id(i), T0)).toBe('neu');
		expect(e.tritt(k, id(12), T0)).toBe('voll');
		expect(e.tritt('gibtesnichtgibt', ANNA, T0)).toBe('weg');
	});
	it('verfallen 60 Tage nach dem letzten Beitritt', () => {
		const e = new Einladungen();
		const k = e.lege(ICH, [], 2026, T0)!;
		expect(e.tritt(k, ANNA, T0 + 50 * TAG)).toBe('neu');
		expect(e.hole(k, T0 + 109 * TAG)).toBeDefined();
		expect(e.hole(k, T0 + 111 * TAG)).toBeUndefined();
	});
	it('lassen jeden austreten, aber nur den Ersteller andere entfernen', () => {
		const e = new Einladungen();
		const k = e.lege(ICH, [ANNA, BEN], 2026, T0)!;
		expect(e.nimmRaus(k, BEN, ANNA)).toBe(false);
		expect(e.nimmRaus(k, ANNA, ANNA)).toBe(true);
		expect(e.nimmRaus(k, BEN, ICH)).toBe(true);
		expect(e.hole(k, T0)?.leute).toEqual([ICH]);
		expect(e.nimmRaus(k, ICH, ICH)).toBe(true);
		expect(e.hole(k, T0)).toBeUndefined();
	});
	it('lassen sich je Person sammeln, zuletzt Belebtes zuerst', () => {
		const e = new Einladungen();
		const alt = e.lege(ICH, [ANNA], 2025, T0)!;
		const fremd = e.lege(ANNA, [BEN], 2026, T0 + TAG)!;
		const neu = e.lege(BEN, [], 2026, T0 + 2 * TAG)!;
		e.tritt(neu, ICH, T0 + 3 * TAG);
		expect(e.vonPerson(ICH, T0 + 3 * TAG).map((x) => x.kennung)).toEqual([neu, alt]);
		expect(e.vonPerson(ANNA, T0 + 3 * TAG).map((x) => x.kennung)).toEqual([fremd, alt]);
		expect(e.vonPerson(id(9), T0)).toEqual([]);
	});
	it('lassen sich nur vom Ersteller benennen, sauber und nicht zu lang', () => {
		const e = new Einladungen();
		const k = e.lege(ICH, [ANNA], 2026, T0)!;
		expect(e.benenne(k, 'Fremd', ANNA)).toBe(false);
		expect(e.benenne(k, '  Silvester\n\u0000Stammtisch  ', ICH)).toBe(true);
		expect(e.hole(k, T0)?.name).toBe('Silvester Stammtisch');
		e.benenne(k, '🏆'.repeat(80), ICH);
		expect([...e.hole(k, T0)!.name!]).toHaveLength(60);
		e.benenne(k, '   ', ICH);
		expect(e.hole(k, T0)).not.toHaveProperty('name');
	});
	it('hören bei zu vielen Einladungen je Person auf', () => {
		const e = new Einladungen();
		for (let i = 0; i < JE_PERSON; i++) expect(e.lege(ICH, [], 2026, T0)).not.toBeNull();
		expect(e.lege(ICH, [], 2026, T0)).toBeNull();
		expect(e.lege(ANNA, [], 2026, T0)).not.toBeNull();
	});
	it('überleben einen Neustart und lassen Unsinn aus der Datei weg', async () => {
		const e = new Einladungen(datei);
		const k = e.lege(ICH, [ANNA], 2025, T0)!;
		e.benenne(k, 'Stammtisch', ICH);
		e.sichere();
		const { readFileSync, writeFileSync } = await import('node:fs');
		const inhalt = JSON.parse(readFileSync(datei, 'utf8'));
		inhalt['zu-kurz'] = inhalt[k];
		writeFileSync(datei, JSON.stringify(inhalt));
		const neu = new Einladungen(datei);
		expect(neu.hole(k, T0)).toMatchObject({ leute: [ANNA, ICH], name: 'Stammtisch' });
		expect(neu.hole('zu-kurz', T0)).toBeUndefined();
	});
});
