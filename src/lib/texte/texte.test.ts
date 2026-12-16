import { describe, expect, it } from 'vitest';
import { teilbar, TEXTE, waehleSprache } from './index.js';

describe('Sprachwahl', () => {
	it.each([
		[undefined, 'de-DE,de;q=0.9,en;q=0.8', 'de'],
		[undefined, 'en-US,en;q=0.9,de;q=0.8', 'en'],
		[undefined, 'en;q=0.5, de-AT', 'de'],
		[undefined, 'fr-FR,de;q=0.3', 'de'],
		[undefined, 'fr-FR,fr;q=0.9', 'en'],
		[undefined, 'de;q=0,en', 'en'],
		[undefined, '*', 'de'],
		[undefined, null, 'de'],
		['en', 'de-DE', 'en'],
		['klingonisch', 'de-DE', 'de']
	] as const)('Cookie %s, Browser %s → %s', (cookie, browser, erwartet) =>
		expect(waehleSprache(cookie, browser)).toBe(erwartet)
	);
});

describe('Links zum Teilen', () => {
	it('nennen genau eine Sprache und behalten die Runde', () => {
		const einmal = teilbar('https://pokale.test/runde?p=1&p=2', 'de');
		expect(einmal).toBe('https://pokale.test/runde?p=1&p=2&sprache=de');
		expect(teilbar(einmal, 'en')).toBe('https://pokale.test/runde?p=1&p=2&sprache=en');
	});
	it('nehmen den Hinweis fürs Beitreten nicht mit', () =>
		expect(teilbar('https://pokale.test/runde?p=1&neu', 'de')).toBe(
			'https://pokale.test/runde?p=1&sprache=de'
		));
});

describe('Texte', () => {
	const links = (wert: unknown): number[] =>
		typeof wert === 'string'
			? [(wert.match(/\[[^\]]+\]/g) ?? []).length]
			: wert && typeof wert === 'object'
				? Object.values(wert).flatMap(links)
				: [];
	it('haben in allen Sprachen an denselben Stellen Links', () =>
		expect(links(TEXTE.en)).toEqual(links(TEXTE.de)));
	it('formatieren je Sprache', () => {
		expect(TEXTE.de.f.dauer(5400)).toBe('1,5 Std.');
		expect(TEXTE.en.f.dauer(5400)).toBe('1.5 h');
		expect(TEXTE.de.f.aufzaehlung(['A', 'B'])).toBe('A und B');
		expect(TEXTE.en.f.aufzaehlung(['A', 'B'])).toBe('A and B');
		expect(TEXTE.de.f.monat(2)).toBe('März');
		expect([1, 2, 3, 11, 12].map(TEXTE.en.runde.rang)).toEqual([
			'1st',
			'2nd',
			'3rd',
			'11th',
			'12th'
		]);
	});
});
