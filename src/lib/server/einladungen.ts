import { randomBytes } from 'node:crypto';
import { HOECHSTENS, JAHRE, STEAMID } from '#lib/runde.js';
import { Ablage, ablageOrt } from './ablage.js';

/** So lange nach dem letzten Beitritt bleibt eine Einladung bestehen. */
export const TAGE = 60;
const FRIST = TAGE * 24 * 3600 * 1000;
/** Gegen volle Platten: so viele offene Einladungen je Person und insgesamt. */
export const JE_PERSON = 20;
export const GESAMT = 5000;
export const KENNUNG = /^[\w-]{16}$/;
export const NAMENSLAENGE = 60;

/** Ein Name in einer Zeile, ohne Steuerzeichen, nicht zu lang. Leer heißt: kein Name. */
export const saeubereName = (name: unknown): string | undefined =>
	typeof name === 'string'
		? [...name.replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, NAMENSLAENGE).join('').trim() ||
			undefined
		: undefined;

export interface Einladung {
	ersteller: string;
	leute: string[];
	jahr: number;
	/** Vergibt, wer die Einladung angelegt hat */
	name?: string;
	/** Letzter Beitritt in Millisekunden, ab da läuft die Frist */
	zuletzt: number;
}

/**
 * Offene Einladungen: ein fester Link, dem man mit Steam-Login selbst beitritt. Gespeichert werden
 * nur SteamIDs, das Jahr und wann zuletzt jemand dazukam.
 */
export class Einladungen {
	#alle = new Map<string, Einladung>();
	#ablage: Ablage;

	constructor(datei?: string) {
		this.#ablage = new Ablage(datei, 'Einladungen', 1000, () => Object.fromEntries(this.#alle));
		const daten = this.#ablage.lies();
		if (!daten || typeof daten !== 'object') return;
		for (const [kennung, wert] of Object.entries(daten)) {
			const e = wert as Partial<Einladung>;
			const leute = Array.isArray(e.leute)
				? e.leute.filter((id) => STEAMID.test(String(id))).slice(0, HOECHSTENS)
				: [];
			if (
				KENNUNG.test(kennung) &&
				STEAMID.test(String(e.ersteller)) &&
				leute.length &&
				JAHRE.includes(Number(e.jahr)) &&
				Number.isFinite(e.zuletzt)
			)
				this.#alle.set(kennung, {
					ersteller: String(e.ersteller),
					leute,
					jahr: Number(e.jahr),
					zuletzt: Number(e.zuletzt),
					...(saeubereName(e.name) && { name: saeubereName(e.name) })
				});
		}
	}

	/** Wirft Abgelaufenes weg. */
	raeume(jetzt = Date.now()): void {
		let weg = false;
		for (const [kennung, e] of this.#alle)
			if (jetzt - e.zuletzt > FRIST) weg = this.#alle.delete(kennung);
		if (weg) this.#ablage.merke();
	}

	hole(kennung: string, jetzt = Date.now()): Einladung | undefined {
		this.raeume(jetzt);
		const e = this.#alle.get(kennung);
		return e && { ...e, leute: [...e.leute] };
	}

	/** Wo jemand dabei ist oder was jemand angelegt hat, zuletzt Belebtes zuerst. */
	vonPerson(wer: string, jetzt = Date.now()): (Einladung & { kennung: string })[] {
		this.raeume(jetzt);
		return [...this.#alle]
			.filter(([, e]) => e.ersteller === wer || e.leute.includes(wer))
			.map(([kennung, e]) => ({ kennung, ...e, leute: [...e.leute] }))
			.sort((a, b) => b.zuletzt - a.zuletzt);
	}

	/** Die Runde als Einladung, wer sie anlegt, kommt dazu. null: zu viele offene Einladungen. */
	lege(ersteller: string, leute: string[], jahr: number, jetzt = Date.now()): string | null {
		this.raeume(jetzt);
		const eigene = [...this.#alle.values()].filter((e) => e.ersteller === ersteller).length;
		if (this.#alle.size >= GESAMT || eigene >= JE_PERSON) return null;
		const alle = [...new Set(leute)].filter((id) => STEAMID.test(id)).slice(0, HOECHSTENS);
		if (!alle.includes(ersteller) && alle.length < HOECHSTENS) alle.push(ersteller);
		const kennung = randomBytes(12).toString('base64url');
		this.#alle.set(kennung, {
			ersteller,
			leute: alle,
			jahr: JAHRE.includes(jahr) ? jahr : JAHRE[JAHRE.length - 1],
			zuletzt: jetzt
		});
		this.#ablage.merke();
		return kennung;
	}

	/** Jeder trägt nur sich selbst ein, und jeder Beitritt verlängert die Frist. */
	tritt(kennung: string, wer: string, jetzt = Date.now()): 'neu' | 'schon' | 'voll' | 'weg' {
		this.raeume(jetzt);
		const e = this.#alle.get(kennung);
		if (!e) return 'weg';
		if (e.leute.includes(wer)) return 'schon';
		if (e.leute.length >= HOECHSTENS) return 'voll';
		e.leute.push(wer);
		e.zuletzt = jetzt;
		this.#ablage.merke();
		return 'neu';
	}

	/** Nur wer die Einladung angelegt hat, darf sie benennen. Leer nimmt den Namen wieder weg. */
	benenne(kennung: string, name: unknown, von: string): boolean {
		const e = this.#alle.get(kennung);
		if (!e || e.ersteller !== von) return false;
		const sauber = saeubereName(name);
		if (sauber) e.name = sauber;
		else delete e.name;
		this.#ablage.merke();
		return true;
	}

	/** `von` nimmt `wer` heraus: sich selbst immer, andere nur, wenn `von` die Einladung angelegt hat. */
	nimmRaus(kennung: string, wer: string, von: string): boolean {
		const e = this.#alle.get(kennung);
		if (!e || !e.leute.includes(wer) || (wer !== von && von !== e.ersteller)) return false;
		e.leute = e.leute.filter((id) => id !== wer);
		if (!e.leute.length) this.#alle.delete(kennung);
		this.#ablage.merke();
		return true;
	}

	sichere(): void {
		this.#ablage.sichere();
	}
}

export const einladungen = new Einladungen(ablageOrt('einladungen.json'));
process.on('sveltekit:shutdown', () => einladungen.sichere());
setInterval(() => einladungen.raeume(), 3600 * 1000).unref();
