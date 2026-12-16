import type { Rueckblick, Spiel } from '#lib/typen.js';

// Erfundene Runde, nur für die Tests. Die Spiele gibt es, die Leute nicht.
type Kurz = [appid: number, stunden: number, sitzungen: number, neu: boolean, jahr: number];
const spiele = (liste: Kurz[]): Spiel[] =>
	liste.map(([appid, stunden, sitzungen, neu, erschienen]) => ({
		appid,
		sekunden: stunden * 3600,
		sitzungen,
		neu,
		demo: false,
		erschienen
	}));

function person(
	angaben: Pick<Rueckblick, 'steamid' | 'name' | 'spiele' | 'monate' | 'tags'> & Partial<Rueckblick>
): Rueckblick {
	return {
		sekunden: angaben.spiele.reduce((a, s) => a + s.sekunden, 0),
		sitzungen: angaben.spiele.reduce((a, s) => a + s.sitzungen, 0),
		serie: 0,
		erfolge: 0,
		selteneErfolge: 0,
		geschenke: 0,
		badges: 0,
		beitraege: 0,
		anteilLinux: 0,
		anteilController: 0,
		...angaben
	};
}

export const TESTRUNDE: Rueckblick[] = [
	person({
		steamid: 'test-1',
		name: 'Schorsch',
		spiele: spiele([
			[413150, 212, 96, false, 2016],
			[427520, 140, 41, false, 2020],
			[620, 9, 4, false, 2011],
			[548430, 22, 11, true, 2020]
		]),
		monate: [
			{ monat: 0, appids: [413150, 427520] },
			{ monat: 3, appids: [548430, 620] }
		],
		tags: { bau: 22, ruhe: 18, koop: 6 },
		serie: 23,
		erfolge: 61,
		selteneErfolge: 4,
		geschenke: 1,
		anteilLinux: 0.82,
		anteilController: 0.1
	}),
	person({
		steamid: 'test-2',
		name: 'Biggi',
		spiele: spiele([
			[1245620, 96, 38, false, 2022],
			[548430, 41, 19, false, 2020],
			[220, 14, 6, false, 2004],
			[413150, 3, 1, true, 2016],
			[646570, 18, 33, true, 2019],
			[1145360, 27, 24, true, 2020],
			[367520, 1, 1, true, 2017]
		]),
		monate: [
			{ monat: 3, appids: [548430, 1245620] },
			{ monat: 6, appids: [413150, 646570, 220] }
		],
		tags: { hart: 25, koop: 11, karten: 9 },
		serie: 9,
		erfolge: 143,
		selteneErfolge: 21,
		badges: 4,
		beitraege: 6,
		anteilController: 0.71
	}),
	person({
		steamid: 'test-3',
		name: 'Kalle',
		spiele: spiele([
			[646570, 12, 48, false, 2019],
			[1145360, 6, 5, false, 2020],
			[105600, 8, 7, false, 2011],
			[4000, 5, 12, false, 2006],
			[440, 17, 51, false, 2007],
			[620, 1, 1, true, 2011],
			[367520, 1, 1, true, 2017],
			[1245620, 1, 1, true, 2022],
			[427520, 1, 1, true, 2020]
		]),
		monate: [
			{ monat: 6, appids: [646570, 440] },
			{ monat: 10, appids: [1245620, 427520, 367520] }
		],
		tags: { karten: 17, hart: 9, koop: 12, ruhe: 2 },
		serie: 5,
		erfolge: 38,
		selteneErfolge: 2,
		geschenke: 7,
		anteilController: 0.2
	})
];
