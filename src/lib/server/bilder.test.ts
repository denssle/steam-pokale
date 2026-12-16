import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET } from '../../routes/bild/[kennung]/+server.js';
import { bildkennung } from './bilder.js';

let abgerufen: string[];
let antwort: () => Response;
const jpeg = () => new Response('bild', { headers: { 'content-type': 'image/jpeg' } });
const hole = (kennung: string) => GET({ params: { kennung } } as Parameters<typeof GET>[0]);

beforeEach(() => {
	abgerufen = [];
	antwort = jpeg;
	vi.spyOn(console, 'error').mockImplementation(() => {});
	vi.stubGlobal('fetch', async (url: string) => {
		abgerufen.push(url);
		return antwort();
	});
});
afterEach(() => {
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

describe('Profilbilder', () => {
	it('kommen von Steam und werden gemerkt', async () => {
		const k = 'a'.repeat(40);
		expect((await hole(k)).headers.get('content-type')).toBe('image/jpeg');
		expect(await (await hole(k)).text()).toBe('bild');
		expect(abgerufen).toEqual([`https://avatars.steamstatic.com/${k}_medium.jpg`]);
	});
	it.each(['', 'x', '../../boese', 'A'.repeat(40), `${'a'.repeat(40)}/..`])(
		'fragt bei „%s“ gar nicht erst',
		async (kennung) => {
			expect((await hole(kennung)).status).toBe(404);
			expect(abgerufen).toEqual([]);
		}
	);
	it('reicht nur JPEGs durch', async () => {
		antwort = () => new Response('<script>', { headers: { 'content-type': 'text/html' } });
		expect((await hole('b'.repeat(40))).status).toBe(502);
	});
	it('kennt Steams Fragezeichen', () => {
		expect(bildkennung('fef49e7fa7e1997310d705b2a6158ff8dc1cdfeb')).toBeNull();
		expect(bildkennung(undefined)).toBeNull();
		expect(bildkennung('c'.repeat(40))).toBe('c'.repeat(40));
	});
});
