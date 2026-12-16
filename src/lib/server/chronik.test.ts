import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Cookies } from '@sveltejs/kit';
import { alleTage, Chronik, zaehle } from './chronik.js';

let ordner: string;
let datei: string;
beforeEach(() => {
	ordner = mkdtempSync(join(tmpdir(), 'chronik-'));
	datei = join(ordner, 'tief/chronik.json');
});
afterEach(() => {
	rmSync(ordner, { recursive: true, force: true });
	vi.restoreAllMocks();
});

describe('Chronik', () => {
	it('zählt nach Berliner Tagen und überlebt einen Neustart', () => {
		const c = new Chronik(datei);
		c.zaehle('runden', new Date('2026-12-16T22:30:00Z'));
		c.zaehle('runden', new Date('2026-12-16T23:30:00Z'));
		c.zaehle('anmeldungen', new Date('2026-12-16T23:30:00Z'));
		c.sichere();
		expect(new Chronik(datei).tage()).toEqual([
			{ tag: '2026-12-17', start: 0, runden: 1, anmeldungen: 1, beitritte: 0 },
			{ tag: '2026-12-16', start: 0, runden: 1, anmeldungen: 0, beitritte: 0 }
		]);
	});
	it('speichert nur Tage und Zahlen', () => {
		const c = new Chronik(datei);
		c.zaehle('start', new Date('2026-12-16T12:00:00Z'));
		c.sichere();
		expect(JSON.parse(readFileSync(datei, 'utf8'))).toEqual({
			'2026-12-16': { start: 1, runden: 0, anmeldungen: 0, beitritte: 0 }
		});
	});
	it('legt eine kaputte Datei beiseite', () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		const kaputt = join(ordner, 'chronik.json');
		writeFileSync(kaputt, '{halb');
		expect(new Chronik(kaputt).tage()).toEqual([]);
		expect(existsSync(`${kaputt}.kaputt`)).toBe(true);
	});
	it('zählt weder Maschinen noch Leute, die das nicht wollen', () => {
		const besuch = (browser: string, keks?: string) =>
			zaehle('beitritte', {
				request: new Request('https://x.test', { headers: { 'user-agent': browser } }),
				cookies: { get: () => keks } as unknown as Cookies
			});
		besuch('Mozilla/5.0 (compatible; Discordbot/2.0)');
		besuch('WhatsApp/2.23');
		besuch('');
		besuch('Mozilla/5.0 Firefox/140.0', '1');
		expect(alleTage()).toEqual([]);
		besuch('Mozilla/5.0 Firefox/140.0');
		besuch('Mozilla/5.0 (Windows NT 10.0; Valve Steam GameOverlay) Chrome/126 Safari');
		expect(alleTage()[0].beitritte).toBe(2);
	});
});
