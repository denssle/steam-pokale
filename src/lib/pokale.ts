import type { Texte } from './texte/index.js';
import type { Rueckblick, Spiel, Spielnamen } from './typen.js';

/** Erst ab so vielen Jahren gilt ein Spiel als Fundstück. */
const ALT_AB_JAHREN = 15;

interface PokalRegel {
	/** Titel und Sprüche stehen unter diesem Namen in `texte/`. */
	id: keyof Texte['pokale'];
	/** Höchster Wert gewinnt; 0 heißt: nicht im Rennen. */
	wert: (r: Rueckblick, jahr: number) => number;
	begruendung: (r: Rueckblick, t: Texte, namen: Spielnamen, jahr: number) => string;
}

export interface Pokal {
	id: string;
	titel: string;
	wofuer: string;
	/** Mehrere bei Gleichstand */
	gewinner: { steamid: string; begruendung: string }[];
}

const summe = (zahlen: number[]) => zahlen.reduce((a, b) => a + b, 0);
const spielname = (appid: number, namen: Spielnamen, t: Texte) => namen[appid] ?? t.spiel(appid);
export const lieblingsspiel = (r: Rueckblick): Spiel | undefined =>
	r.spiele.reduce<Spiel | undefined>((a, b) => (!a || b.sekunden > a.sekunden ? b : a), undefined);

/** So viele Spiele waren es wirklich, Demos und Playtests zählen nicht. */
export const spielezahl = (r: Rueckblick) => r.spiele.filter((s) => !s.demo).length;
/** Darunter steht gerundet „0 %“ in der Begründung, das ist keinen Pokal wert. */
const abEinemProzent = (anteil: number) => (anteil >= 0.01 ? anteil : 0);

const alteSpiele = (r: Rueckblick, jahr: number) =>
	r.spiele.filter((s) => s.erschienen !== null && jahr - s.erschienen >= ALT_AB_JAHREN);
const liebstesAltes = (r: Rueckblick, jahr: number): Spiel | undefined =>
	lieblingsspiel({ ...r, spiele: alteSpiele(r, jahr) });
const einmalige = (r: Rueckblick) => r.spiele.filter((s) => !s.demo && s.sitzungen === 1);
const neue = (r: Rueckblick) => r.spiele.filter((s) => !s.demo && s.neu);

export const REGELN: PokalRegel[] = [
	{
		id: 'vollzeit',
		wert: (r) => r.sekunden,
		begruendung: (r, t) => t.pokale.vollzeit.text(r.sekunden, Math.round(r.sekunden / 3600 / 40))
	},
	{
		id: 'monogam',
		wert: (r) => (r.sekunden ? (lieblingsspiel(r)?.sekunden ?? 0) / r.sekunden : 0),
		begruendung: (r, t, namen) => {
			const s = lieblingsspiel(r)!;
			return t.pokale.monogam.text(s.sekunden / r.sekunden, spielname(s.appid, namen, t));
		}
	},
	{
		id: 'probiert',
		wert: (r) => einmalige(r).length,
		begruendung: (r, t) => t.pokale.probiert.text(einmalige(r).length)
	},
	{
		id: 'buffet',
		wert: spielezahl,
		begruendung: (r, t) => t.pokale.buffet.text(spielezahl(r))
	},
	{
		id: 'serie',
		wert: (r) => r.serie,
		begruendung: (r, t) => t.pokale.serie.text(r.serie)
	},
	{
		id: 'sitzfleisch',
		wert: (r) => (r.sitzungen ? r.sekunden / r.sitzungen : 0),
		begruendung: (r, t) => t.pokale.sitzfleisch.text(r.sekunden / r.sitzungen)
	},
	{
		id: 'drehtuer',
		wert: (r) => r.sitzungen,
		begruendung: (r, t) => t.pokale.drehtuer.text(r.sitzungen)
	},
	{
		id: 'archaeologie',
		wert: (r, jahr) => summe(alteSpiele(r, jahr).map((s) => s.sekunden)),
		begruendung: (r, t, namen, jahr) => {
			const liebstes = liebstesAltes(r, jahr)!;
			return t.pokale.archaeologie.text(
				summe(alteSpiele(r, jahr).map((s) => s.sekunden)),
				spielname(liebstes.appid, namen, t),
				liebstes.erschienen!
			);
		}
	},
	{
		id: 'neuland',
		wert: (r) => neue(r).length,
		begruendung: (r, t) => t.pokale.neuland.text(neue(r).length)
	},
	{
		id: 'erfolge',
		wert: (r) => r.erfolge,
		begruendung: (r, t) => t.pokale.erfolge.text(r.erfolge)
	},
	{
		id: 'selten',
		wert: (r) => r.selteneErfolge,
		begruendung: (r, t) => t.pokale.selten.text(r.selteneErfolge)
	},
	{
		id: 'geschenke',
		wert: (r) => r.geschenke,
		begruendung: (r, t) => t.pokale.geschenke.text(r.geschenke)
	},
	{
		id: 'badges',
		wert: (r) => r.badges,
		begruendung: (r, t) => t.pokale.badges.text(r.badges)
	},
	{
		id: 'linux',
		wert: (r) => abEinemProzent(r.anteilLinux),
		begruendung: (r, t) => t.pokale.linux.text(r.anteilLinux)
	},
	{
		id: 'sofa',
		wert: (r) => abEinemProzent(r.anteilController),
		begruendung: (r, t) => t.pokale.sofa.text(r.anteilController)
	},
	{
		id: 'stammtisch',
		wert: (r) => r.beitraege,
		begruendung: (r, t) => t.pokale.stammtisch.text(r.beitraege)
	}
];

/** Spiele, deren Namen in Tabelle oder Begründungen auftauchen können. */
export const genannteSpiele = (runde: Rueckblick[], jahr: number): number[] =>
	runde.flatMap((r) =>
		[lieblingsspiel(r), liebstesAltes(r, jahr)].flatMap((s) => (s ? [s.appid] : []))
	);

/** Verteilt die Pokale. Allein kann man nichts gewinnen, dafür braucht es eine Runde. */
export function vergebePokale(
	runde: Rueckblick[],
	namen: Spielnamen,
	jahr: number,
	t: Texte
): Pokal[] {
	if (runde.length < 2) return [];
	return REGELN.flatMap((regel) => {
		const werte = runde.map((r) => regel.wert(r, jahr));
		const bester = Math.max(...werte);
		// Haben alle dasselbe, ist es keine Leistung.
		if (bester <= 0 || werte.every((w) => w === bester)) return [];
		const { titel, wofuer } = t.pokale[regel.id];
		return [
			{
				id: regel.id,
				titel,
				wofuer: typeof wofuer === 'string' ? wofuer : wofuer(ALT_AB_JAHREN),
				gewinner: runde
					.filter((_, i) => werte[i] === bester)
					.map((r) => ({ steamid: r.steamid, begruendung: regel.begruendung(r, t, namen, jahr) }))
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
