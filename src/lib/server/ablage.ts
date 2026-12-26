import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { building, dev } from '$app/env';
import { meldung } from './abruf.js';

/** Außerhalb des Programmordners, den räumt jeder Deploy auf. Lokal und im Build: keine Datei. */
export const ablageOrt = (name: string): string | undefined =>
	dev || building ? undefined : join(homedir(), '.local/share/steam-pokale', name);

/**
 * Eine JSON-Datei, die gebündelt und am Stück geschrieben wird. Ohne Pfad bleibt alles im
 * Arbeitsspeicher.
 */
export class Ablage {
	#wartet: NodeJS.Timeout | undefined;

	constructor(
		private readonly datei: string | undefined,
		private readonly name: string,
		private readonly verzoegerung: number,
		private readonly inhalt: () => unknown
	) {}

	/** Was in der Datei steht. Eine kaputte Datei wird beiseitegelegt, dann fangen wir neu an. */
	lies(): unknown {
		if (!this.datei) return undefined;
		try {
			return JSON.parse(readFileSync(this.datei, 'utf8'));
		} catch (fehler) {
			if ((fehler as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
			console.error(`${this.name} nicht lesbar, fange neu an:`, meldung(fehler));
			try {
				renameSync(this.datei, `${this.datei}.kaputt`);
			} catch {
				// Dann überschreiben wir sie eben.
			}
			return undefined;
		}
	}

	/** Etwas hat sich geändert: gleich speichern, mehrere Änderungen auf einmal. */
	merke(): void {
		if (this.datei) this.#wartet ??= setTimeout(() => this.sichere(), this.verzoegerung).unref();
	}

	/** Schreibt erst daneben und tauscht dann, damit nie eine halbe Datei liegen bleibt. */
	sichere(): void {
		if (!this.datei || !this.#wartet) return;
		clearTimeout(this.#wartet);
		this.#wartet = undefined;
		try {
			mkdirSync(dirname(this.datei), { recursive: true });
			writeFileSync(`${this.datei}.neu`, JSON.stringify(this.inhalt(), null, '\t'));
			renameSync(`${this.datei}.neu`, this.datei);
		} catch (fehler) {
			console.error(`${this.name} nicht gespeichert:`, meldung(fehler));
		}
	}
}
