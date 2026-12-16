import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HOECHSTLAENGE, lies, spitznamen } from './spitznamen.svelte.js';

let speicher: Map<string, string>;
beforeEach(() => {
	speicher = new Map();
	vi.stubGlobal('localStorage', {
		getItem: (k: string) => speicher.get(k) ?? null,
		setItem: (k: string, v: string) => speicher.set(k, v)
	});
	spitznamen.lade();
});
afterEach(() => vi.unstubAllGlobals());

describe('Spitznamen', () => {
	it('überleben das Neuladen und lassen sich wieder löschen', () => {
		spitznamen.setze('1', 'Nervensäge');
		spitznamen.setze('2', 'Chefin');
		spitznamen.lade();
		expect(spitznamen.von('1')).toBe('Nervensäge');
		spitznamen.setze('1', '  ');
		spitznamen.lade();
		expect(spitznamen.von('1')).toBeUndefined();
		expect(spitznamen.von('2')).toBe('Chefin');
	});
	it('kürzen überlange Namen', () => {
		spitznamen.setze('1', 'x'.repeat(99));
		expect(spitznamen.von('1')).toHaveLength(HOECHSTLAENGE);
	});
	it.each([null, '', 'kaputt{', 'null', '[1]', '{"1":5,"2":" "}'])('verkraften %s', (roh) =>
		expect(lies(roh)).toEqual({})
	);
	it('kommen ohne Speicher aus', () => {
		vi.stubGlobal('localStorage', undefined);
		spitznamen.lade();
		spitznamen.setze('1', 'Kurzzeit');
		expect(spitznamen.von('1')).toBe('Kurzzeit');
	});
});
