import { anzahl, dauer, prozent, zahl } from './format.js';
import type { Rueckblick, Spiel, Spielnamen } from './typen.js';

/** Erst ab so vielen Jahren gilt ein Spiel als Fundstück. */
const ALT_AB_JAHREN = 15;

interface PokalRegel {
	id: string;
	titel: string;
	wofuer: string;
	/** Höchster Wert gewinnt; 0 heißt: nicht im Rennen. */
	wert: (r: Rueckblick, jahr: number) => number;
	begruendung: (r: Rueckblick, namen: Spielnamen, jahr: number) => string;
}

export interface Pokal {
	id: string;
	titel: string;
	wofuer: string;
	/** Mehrere bei Gleichstand */
	gewinner: { steamid: string; begruendung: string }[];
}

const summe = (zahlen: number[]) => zahlen.reduce((a, b) => a + b, 0);
const spielname = (appid: number, namen: Spielnamen) => namen[appid] ?? `Spiel Nr. ${appid}`;
export const lieblingsspiel = (r: Rueckblick): Spiel | undefined =>
	r.spiele.reduce<Spiel | undefined>((a, b) => (!a || b.sekunden > a.sekunden ? b : a), undefined);

/** So viele Spiele waren es wirklich, Demos und Playtests zählen nicht. */
export const spielezahl = (r: Rueckblick) => r.spiele.filter((s) => !s.demo).length;
/** Darunter steht gerundet „0 %“ in der Begründung, das ist keinen Pokal wert. */
const abEinemProzent = (anteil: number) => (anteil >= 0.01 ? anteil : 0);

function arbeitswochen(sekunden: number): string {
	const wochen = Math.round(sekunden / 3600 / 40);
	if (wochen === 0) return 'Nicht mal eine halbe Arbeitswoche, und das reicht hier schon.';
	if (wochen === 1) return 'Das ist eine Arbeitswoche, unbezahlt.';
	return `Das sind ${zahl(wochen)} Arbeitswochen, unbezahlt.`;
}

const alteSpiele = (r: Rueckblick, jahr: number) =>
	r.spiele.filter((s) => s.erschienen !== null && jahr - s.erschienen >= ALT_AB_JAHREN);
const liebstesAltes = (r: Rueckblick, jahr: number): Spiel | undefined =>
	lieblingsspiel({ ...r, spiele: alteSpiele(r, jahr) });
const einmalige = (r: Rueckblick) => r.spiele.filter((s) => !s.demo && s.sitzungen === 1);
const neue = (r: Rueckblick) => r.spiele.filter((s) => !s.demo && s.neu);

export const REGELN: PokalRegel[] = [
	{
		id: 'vollzeit',
		titel: 'Vollzeitstelle',
		wofuer: 'Meiste Spielzeit',
		wert: (r) => r.sekunden,
		begruendung: (r) => `${dauer(r.sekunden)} gespielt. ${arbeitswochen(r.sekunden)}`
	},
	{
		id: 'monogam',
		titel: 'Treue Seele',
		wofuer: 'Größter Anteil für ein einziges Spiel',
		wert: (r) => (r.sekunden ? (lieblingsspiel(r)?.sekunden ?? 0) / r.sekunden : 0),
		begruendung: (r, namen) => {
			const s = lieblingsspiel(r)!;
			return `${prozent(s.sekunden / r.sekunden)} der Zeit nur ${spielname(s.appid, namen)}. Andere Spiele wissen Bescheid.`;
		}
	},
	{
		id: 'probiert',
		titel: 'Nur mal probiert',
		wofuer: 'Meiste Spiele, die genau einmal gestartet wurden',
		wert: (r) => einmalige(r).length,
		begruendung: (r) =>
			`${anzahl(einmalige(r).length, 'Spiel', 'Spiele')} gestartet und nie wiedergekommen.`
	},
	{
		id: 'buffet',
		titel: 'Buffetfräse',
		wofuer: 'Meiste verschiedene Spiele',
		wert: spielezahl,
		begruendung: (r) => `${anzahl(spielezahl(r), 'Spiel', 'Spiele')} auf dem Teller gehabt.`
	},
	{
		id: 'serie',
		titel: 'Dauerbrenner',
		wofuer: 'Längste Serie am Stück',
		wert: (r) => r.serie,
		begruendung: (r) => `${anzahl(r.serie, 'Tag', 'Tage')} hintereinander gespielt.`
	},
	{
		id: 'sitzfleisch',
		titel: 'Sitzfleisch',
		wofuer: 'Längste Sitzung im Schnitt',
		wert: (r) => (r.sitzungen ? r.sekunden / r.sitzungen : 0),
		begruendung: (r) => `${dauer(r.sekunden / r.sitzungen)} pro Sitzung. Im Schnitt!`
	},
	{
		id: 'drehtuer',
		titel: 'Drehtür',
		wofuer: 'Meiste Spielstarts',
		wert: (r) => r.sitzungen,
		begruendung: (r) => `${zahl(r.sitzungen)}-mal „nur kurz“ reingeschaut.`
	},
	{
		id: 'archaeologie',
		titel: 'Grabungsleitung',
		wofuer: `Meiste Zeit in Spielen ab ${ALT_AB_JAHREN} Jahren`,
		wert: (r, jahr) => summe(alteSpiele(r, jahr).map((s) => s.sekunden)),
		begruendung: (r, namen, jahr) => {
			const alt = alteSpiele(r, jahr);
			const liebstes = liebstesAltes(r, jahr)!;
			return `${dauer(summe(alt.map((s) => s.sekunden)))} in Antiquitäten, allen voran ${spielname(liebstes.appid, namen)} (${liebstes.erschienen}).`;
		}
	},
	{
		id: 'neuland',
		titel: 'Immer was Neues',
		wofuer: 'Meiste Spiele zum ersten Mal gespielt',
		wert: (r) => neue(r).length,
		begruendung: (r) =>
			`${anzahl(neue(r).length, 'Neuzugang', 'Neuzugänge')}. Der Stapel der Schande wächst mit.`
	},
	{
		id: 'erfolge',
		titel: 'Streberurkunde',
		wofuer: 'Meiste Erfolge',
		wert: (r) => r.erfolge,
		begruendung: (r) => `${anzahl(r.erfolge, 'Erfolg', 'Erfolge')} freigeschaltet.`
	},
	{
		id: 'selten',
		titel: 'Seltener Vogel',
		wofuer: 'Meiste seltene Erfolge',
		wert: (r) => r.selteneErfolge,
		begruendung: (r) =>
			`${anzahl(r.selteneErfolge, 'Erfolg', 'Erfolge')}, die sonst kaum jemand hat.`
	},
	{
		id: 'geschenke',
		titel: 'Weihnachtswunder',
		wofuer: 'Meiste verschenkte Spiele',
		wert: (r) => r.geschenke,
		begruendung: (r) =>
			`${anzahl(r.geschenke, 'Geschenk', 'Geschenke')} verschickt. Bitte alle mal nett sein.`
	},
	{
		id: 'linux',
		titel: 'Pinguin am Bande',
		wofuer: 'Größter Anteil unter Linux, auf Deck oder Steam Machine',
		wert: (r) => abEinemProzent(r.anteilLinux),
		begruendung: (r) => `${prozent(r.anteilLinux)} der Spielzeit ohne Windows.`
	},
	{
		id: 'sofa',
		titel: 'Sofaplatz',
		wofuer: 'Größter Anteil mit Controller',
		wert: (r) => abEinemProzent(r.anteilController),
		begruendung: (r) => `${prozent(r.anteilController)} der Spielzeit mit Controller in der Hand.`
	},
	{
		id: 'stammtisch',
		titel: 'Stammtischrede',
		wofuer: 'Meiste Rezensionen und Forenbeiträge',
		wert: (r) => r.beitraege,
		begruendung: (r) => `${anzahl(r.beitraege, 'Wortmeldung', 'Wortmeldungen')} auf Steam.`
	}
];

/** Spiele, deren Namen in Tabelle oder Begründungen auftauchen können. */
export const genannteSpiele = (runde: Rueckblick[], jahr: number): number[] =>
	runde.flatMap((r) =>
		[lieblingsspiel(r), liebstesAltes(r, jahr)].flatMap((s) => (s ? [s.appid] : []))
	);

/** Verteilt die Pokale. Allein kann man nichts gewinnen, dafür braucht es eine Runde. */
export function vergebePokale(runde: Rueckblick[], namen: Spielnamen, jahr: number): Pokal[] {
	if (runde.length < 2) return [];
	return REGELN.flatMap((regel) => {
		const werte = runde.map((r) => regel.wert(r, jahr));
		const bester = Math.max(...werte);
		// Haben alle dasselbe, ist es keine Leistung.
		if (bester <= 0 || werte.every((w) => w === bester)) return [];
		return [
			{
				id: regel.id,
				titel: regel.titel,
				wofuer: regel.wofuer,
				gewinner: runde
					.filter((_, i) => werte[i] === bester)
					.map((r) => ({ steamid: r.steamid, begruendung: regel.begruendung(r, namen, jahr) }))
			}
		];
	});
}

/** Kosinus-Ähnlichkeit der Genre-Gewichte, 0 bis 1. */
export function aehnlichkeit(a: Rueckblick, b: Rueckblick): number {
	const laenge = (r: Rueckblick) => Math.sqrt(summe(Object.values(r.tags).map((g) => g * g)));
	const nenner = laenge(a) * laenge(b);
	if (!nenner) return 0;
	return summe(Object.entries(a.tags).map(([tag, g]) => g * (b.tags[tag] ?? 0))) / nenner;
}

export interface Paar {
	a: string;
	b: string;
	aehnlichkeit: number;
}

/** Alle Paare, das ähnlichste zuerst. Ohne Genre-Daten kein Urteil. */
export function paare(runde: Rueckblick[]): Paar[] {
	const mit = runde.filter((r) => Object.keys(r.tags).length);
	return mit
		.flatMap((a, i) =>
			mit
				.slice(i + 1)
				.map((b) => ({ a: a.steamid, b: b.steamid, aehnlichkeit: aehnlichkeit(a, b) }))
		)
		.sort((x, y) => y.aehnlichkeit - x.aehnlichkeit);
}

export interface GemeinsamesSpiel {
	appid: number;
	spieler: { steamid: string; sekunden: number }[];
	/** Monate, in denen mindestens zwei es gespielt haben (0 = Januar) */
	monate: number[];
}

/** Spiele, die mindestens zwei gespielt haben: erst die verbreitetsten, dann die längsten. */
export function gemeinsameSpiele(runde: Rueckblick[]): GemeinsamesSpiel[] {
	const alle = new Map<number, GemeinsamesSpiel>();
	for (const r of runde)
		for (const s of r.spiele) {
			const eintrag = alle.get(s.appid) ?? { appid: s.appid, spieler: [], monate: [] };
			eintrag.spieler.push({ steamid: r.steamid, sekunden: s.sekunden });
			alle.set(s.appid, eintrag);
		}
	const zeit = (g: GemeinsamesSpiel) => summe(g.spieler.map((s) => s.sekunden));
	return [...alle.values()]
		.filter((g) => g.spieler.length > 1)
		.map((g) => ({
			...g,
			spieler: g.spieler.sort((a, b) => b.sekunden - a.sekunden),
			monate: Array.from({ length: 12 }, (_, m) => m).filter(
				(m) =>
					runde.filter((r) => r.monate.some((x) => x.monat === m && x.appids.includes(g.appid)))
						.length > 1
			)
		}))
		.sort((a, b) => b.spieler.length - a.spieler.length || zeit(b) - zeit(a));
}
