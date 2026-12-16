import { de, type Texte } from './de.js';
import { en } from './en.js';

export type { Texte };
export type Sprache = 'de' | 'en';

export const TEXTE: Record<Sprache, Texte> = { de, en };

export const istSprache = (wert: unknown): wert is Sprache => wert === 'de' || wert === 'en';

/**
 * Die gewählte Sprache, sonst die liebste aus `Accept-Language`, die wir können.
 * Wer nur andere Sprachen spricht, bekommt Englisch, wer gar nichts sagt, Deutsch.
 */
export function waehleSprache(gewaehlt: string | undefined, akzeptiert: string | null): Sprache {
	if (istSprache(gewaehlt)) return gewaehlt;
	const wuensche = (akzeptiert ?? '')
		.split(',')
		.map((teil) => {
			const [kuerzel, ...rest] = teil.trim().toLowerCase().split(';');
			const q = rest.map((r) => /^\s*q=([\d.]+)/.exec(r)?.[1]).find(Boolean);
			return { sprache: kuerzel.split('-')[0], q: q ? Number(q) : 1 };
		})
		.filter((w) => w.sprache && w.sprache !== '*' && w.q > 0)
		.sort((a, b) => b.q - a.q);
	if (!wuensche.length) return 'de';
	return wuensche.map((w) => w.sprache).find(istSprache) ?? 'en';
}

/**
 * Hängt die Sprache an einen Link zum Teilen. Sie gilt nur für die Vorschau im Chat: Die holt oft
 * ein Server, der keine Sprache nennt. Die Seite selbst zeigt jedem weiter seine eigene.
 */
export function teilbar(adresse: string, sprache: Sprache): string {
	const url = new URL(adresse);
	url.searchParams.delete('neu');
	url.searchParams.set('sprache', sprache);
	return url.href;
}
