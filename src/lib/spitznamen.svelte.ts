const SCHLUESSEL = 'spitznamen';
export const HOECHSTLAENGE = 32;

/** Liest den gespeicherten Stand; was nicht passt, fällt weg. */
export function lies(roh: string | null): Record<string, string> {
	try {
		const daten: unknown = JSON.parse(roh ?? '{}');
		if (!daten || typeof daten !== 'object') return {};
		return Object.fromEntries(
			Object.entries(daten)
				.filter((e): e is [string, string] => typeof e[1] === 'string' && e[1].trim() !== '')
				.map(([steamid, name]) => [steamid, name.slice(0, HOECHSTLAENGE)])
		);
	} catch {
		return {};
	}
}

/**
 * Spitznamen leben nur im Browser dessen, der sie vergibt. Sie gehen weder an den Server noch in
 * geteilte Links: Wie jemand seine Freunde nennt, ist seine Sache.
 */
class Spitznamen {
	#namen = $state<Record<string, string>>({});

	/** Erst nach dem Laden der Seite aufrufen, der Server kennt die Namen ja nicht. */
	lade(): void {
		try {
			this.#namen = lies(localStorage.getItem(SCHLUESSEL));
		} catch {
			// Speicher gesperrt: dann eben ohne.
		}
	}

	von(steamid: string): string | undefined {
		return this.#namen[steamid]?.trim() || undefined;
	}

	/** Leer heißt: wieder der Steam-Name. */
	setze(steamid: string, name: string): void {
		const { [steamid]: _, ...andere } = this.#namen;
		this.#namen = name.trim() ? { ...andere, [steamid]: name.slice(0, HOECHSTLAENGE) } : andere;
		try {
			localStorage.setItem(SCHLUESSEL, JSON.stringify(this.#namen));
		} catch {
			// Gilt dann nur, bis die Seite neu geladen wird.
		}
	}
}

export const spitznamen = new Spitznamen();
