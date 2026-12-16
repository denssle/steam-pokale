import { frageBild } from './abruf.js';
import { Speicher } from './speicher.js';

/** So nennt Steam ein Profilbild. Die Adresse bauen wir daraus immer selbst. */
export const BILDKENNUNG = /^[0-9a-f]{40}$/;
/** Das Fragezeichen für alle ohne eigenes Bild; da ist unser Wimpel hübscher. */
const OHNE_BILD = 'fef49e7fa7e1997310d705b2a6158ff8dc1cdfeb';
const HOECHSTENS_BYTES = 100_000;
const STUNDE = 3_600_000;

const bilder = new Speicher<ArrayBuffer | null>(500);

export const bildkennung = (roh: string | undefined): string | null =>
	roh && BILDKENNUNG.test(roh) && roh !== OHNE_BILD ? roh : null;

/** 64 × 64 Pixel, rund 2 KB. null: gibt es nicht. */
export const holeBild = (kennung: string): Promise<ArrayBuffer | null> =>
	bilder.hole(
		kennung,
		async () => {
			const antwort = await frageBild(`https://avatars.steamstatic.com/${kennung}_medium.jpg`);
			if (antwort.status === 404) return null;
			if (!antwort.ok) throw new Error(`HTTP ${antwort.status}`);
			if (antwort.headers.get('content-type') !== 'image/jpeg') throw new Error('kein JPEG');
			const bild = await antwort.arrayBuffer();
			if (bild.byteLength > HOECHSTENS_BYTES) throw new Error('zu groß');
			return bild;
		},
		(bild) => (bild ? STUNDE : 60_000)
	);
