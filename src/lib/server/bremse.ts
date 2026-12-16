/** Erlaubt höchstens `anzahl` Durchgänge je Zeitfenster. */
export class Bremse {
	#beginn = -Infinity;
	#gezaehlt = 0;

	constructor(
		private readonly anzahl: number,
		private readonly fenster: number
	) {}

	frei(jetzt = Date.now()): boolean {
		if (jetzt - this.#beginn >= this.fenster) {
			this.#beginn = jetzt;
			this.#gezaehlt = 0;
		}
		return ++this.#gezaehlt <= this.anzahl;
	}
}
