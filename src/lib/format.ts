const zahl0 = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 });
const zahl1 = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });

export const zahl = (n: number) => zahl0.format(n);
export const prozent = (anteil: number) => `${zahl0.format(anteil * 100)} %`;

export function dauer(sekunden: number): string {
	if (sekunden < 60) return 'unter 1 Min.';
	if (sekunden < 3600) return `${zahl0.format(sekunden / 60)} Min.`;
	const stunden = sekunden / 3600;
	return `${(stunden < 10 ? zahl1 : zahl0).format(stunden)} Std.`;
}

/** „1 Spiel“, „3 Spiele“ */
export const anzahl = (n: number, eins: string, viele: string) =>
	`${zahl(n)} ${n === 1 ? eins : viele}`;

/** „Anna“, „Anna und Ben“, „Anna, Ben und Cem“ */
export const aufzaehlung = (namen: string[]) =>
	new Intl.ListFormat('de-DE', { type: 'conjunction' }).format(namen);
