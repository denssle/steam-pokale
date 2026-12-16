import { AsyncLocalStorage } from 'node:async_hooks';
import { Bremse } from './bremse.js';

export interface Besucher {
	schluessel: string;
	/** Höchstens so viele Abrufe bei Steam je Minute */
	grenze: number;
}

const INSGESAMT = 400;
/** Reicht für vier volle Runden, die der Server noch nicht kennt. */
const ANONYM = 100;
/** Reicht für eine lange Freundesliste. */
const ANGEMELDET = 250;

const alle = new Bremse(60_000);
const einzelne = new Bremse(60_000);
// Profilbilder kommen von einem anderen Server und in Scharen, deshalb zählen sie für sich.
const BILDER_INSGESAMT = 1500;
const BILDER_EINZELN = 300;
const alleBilder = new Bremse(60_000);
const einzelneBilder = new Bremse(60_000);
const aktuell = new AsyncLocalStorage<Besucher>();

/**
 * Wer angemeldet ist, zählt als Konto, sonst gilt die Adresse. Bei IPv6 nur die vorderen Blöcke:
 * Den Rest kann sich jeder Anschluss aussuchen.
 */
export function besucher(steamid: string | null, adresse: string): Besucher {
	if (steamid) return { schluessel: steamid, grenze: ANGEMELDET };
	const v4 = adresse.replace(/^::ffff:(?=\d+\.)/i, '');
	return {
		schluessel: v4.includes(':') ? v4.split(':').slice(0, 4).join(':') : v4,
		grenze: ANONYM
	};
}

/** Alles, was in `tu` bei Steam abgerufen wird, geht auf die Rechnung dieses Besuchers. */
export const imNamenVon = <T>(wer: Besucher, tu: () => T): T => aktuell.run(wer, tu);

/** Jeder Abruf bei Steam geht hier durch, damit niemand über uns Steam überrennt. */
export async function frage(url: string, init?: RequestInit): Promise<Response> {
	const wer = aktuell.getStore();
	// Erst der Einzelne: Wer sein Maß voll hat, soll den anderen nichts wegnehmen.
	if ((wer && !einzelne.frei(wer.schluessel, wer.grenze)) || !alle.frei('alle', INSGESAMT))
		throw new Error('Zu viele Abrufe bei Steam, kurze Pause');
	return fetch(url, { ...init, signal: AbortSignal.timeout(15_000) });
}

/** Dasselbe für Profilbilder, mit eigenem Maß. */
export async function frageBild(url: string): Promise<Response> {
	const wer = aktuell.getStore();
	if (
		(wer && !einzelneBilder.frei(wer.schluessel, BILDER_EINZELN)) ||
		!alleBilder.frei('alle', BILDER_INSGESAMT)
	)
		throw new Error('Zu viele Bilder bei Steam, kurze Pause');
	return fetch(url, { signal: AbortSignal.timeout(15_000) });
}

/** Fürs Log nur die Meldung: Adressen mit Key oder SteamID haben dort nichts verloren. */
export const meldung = (fehler: unknown) =>
	fehler instanceof Error ? fehler.message : 'unbekannt';
