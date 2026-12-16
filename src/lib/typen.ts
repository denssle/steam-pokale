/** Was wir aus einem Steam-Rückblick brauchen, eingedampft aus rund 160 KB Rohdaten. */
export interface Spiel {
	appid: number;
	sekunden: number;
	sitzungen: number;
	neu: boolean;
	/** Demo oder Playtest */
	demo: boolean;
	/** Erscheinungsjahr, null wenn Steam keins nennt */
	erschienen: number | null;
}

export interface Rueckblick {
	steamid: string;
	name: string;
	sekunden: number;
	sitzungen: number;
	spiele: Spiel[];
	/** Je Monat (0 = Januar) die gespielten appids */
	monate: { monat: number; appids: number[] }[];
	serie: number;
	erfolge: number;
	selteneErfolge: number;
	geschenke: number;
	/** In diesem Jahr verdiente Badges */
	badges: number;
	/** Rezensionen und Forenbeiträge */
	beitraege: number;
	/** Anteile an der Spielzeit, 0 bis 1 */
	anteilLinux: number;
	anteilController: number;
	/** Steam-Tag → Gewicht */
	tags: Record<string, number>;
}

/** appid → Name */
export type Spielnamen = Record<number, string>;
