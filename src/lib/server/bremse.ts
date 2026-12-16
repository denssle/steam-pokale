/** Zählt Abrufe je Schlüssel in einem festen Zeitfenster. */
export class Bremse {
	#beginn = -Infinity;
	#gezaehlt = new Map<string, number>();

	constructor(private readonly fenster: number) {}

	/** Erlaubt höchstens `grenze` Durchgänge je Fenster und Schlüssel. */
	frei(schluessel: string, grenze: number, jetzt = Date.now()): boolean {
		if (jetzt - this.#beginn >= this.fenster) {
			this.#beginn = jetzt;
			this.#gezaehlt.clear();
			// Adressen nicht länger behalten als nötig, auch wenn niemand mehr vorbeikommt.
			setTimeout(() => this.#gezaehlt.clear(), this.fenster).unref();
		}
		const bisher = this.#gezaehlt.get(schluessel) ?? 0;
		if (bisher >= grenze) return false;
		this.#gezaehlt.set(schluessel, bisher + 1);
		return true;
	}
}
