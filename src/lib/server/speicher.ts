interface Eintrag<T> {
	wert: Promise<T>;
	/** Gesetzt, sobald der Abruf fertig ist */
	fertig?: { wert: T; seit: number };
}

/** Kleiner Zwischenspeicher im Arbeitsspeicher; gleichzeitige Anfragen teilen sich einen Abruf. */
export class Speicher<T> {
	#eintraege = new Map<string, Eintrag<T>>();

	constructor(private readonly hoechstens = 1000) {}

	/**
	 * `dauer`: wie lange ein Wert aufgehoben wird.
	 * `geduld`: wie alt er für diese Anfrage sein darf, wenn es frischer sein soll.
	 */
	hole(
		schluessel: string,
		lade: () => Promise<T>,
		dauer: (wert: T) => number,
		geduld: (wert: T) => number = dauer
	): Promise<T> {
		const da = this.#eintraege.get(schluessel);
		if (da && (!da.fertig || Date.now() - da.fertig.seit < geduld(da.fertig.wert))) return da.wert;

		const eintrag: Eintrag<T> = { wert: lade() };
		this.#eintraege.delete(schluessel);
		this.#eintraege.set(schluessel, eintrag);
		if (this.#eintraege.size > this.hoechstens)
			this.#eintraege.delete(this.#eintraege.keys().next().value as string);
		const vergiss = () => {
			if (this.#eintraege.get(schluessel) === eintrag) this.#eintraege.delete(schluessel);
		};
		eintrag.wert.then((wert) => {
			eintrag.fertig = { wert, seit: Date.now() };
			// Wirklich vergessen, nicht nur für ungültig erklären.
			setTimeout(vergiss, dauer(wert)).unref();
		}, vergiss);
		return eintrag.wert;
	}
}
