/** Zahlen, Zeiten und Aufzählungen in der jeweiligen Sprache. */
export function formate(gebiet: string, einheit: { unterEiner: string; min: string; std: string }) {
	const zahl0 = new Intl.NumberFormat(gebiet, { maximumFractionDigits: 0 });
	const zahl1 = new Intl.NumberFormat(gebiet, { maximumFractionDigits: 1 });
	const anteil = new Intl.NumberFormat(gebiet, { style: 'percent', maximumFractionDigits: 0 });
	const liste = new Intl.ListFormat(gebiet, { type: 'conjunction' });
	const monat = new Intl.DateTimeFormat(gebiet, { month: 'long', timeZone: 'UTC' });
	const tag = new Intl.DateTimeFormat(gebiet, {
		day: 'numeric',
		month: 'numeric',
		year: '2-digit',
		timeZone: 'UTC'
	});
	const zahl = (n: number) => zahl0.format(n);

	return {
		zahl,
		/** 0,5 → „50 %“ */
		prozent: (n: number) => anteil.format(n),
		dauer(sekunden: number): string {
			if (sekunden < 60) return einheit.unterEiner;
			if (sekunden < 3600) return `${zahl(sekunden / 60)} ${einheit.min}`;
			const stunden = sekunden / 3600;
			return `${(stunden < 10 ? zahl1 : zahl0).format(stunden)} ${einheit.std}`;
		},
		/** „1 Spiel“, „3 Spiele“ */
		anzahl: (n: number, eins: string, viele: string) => `${zahl(n)} ${n === 1 ? eins : viele}`,
		/** „Anna“, „Anna und Ben“, „Anna, Ben und Cem“ */
		aufzaehlung: (namen: string[]) => liste.format(namen),
		/** „2026-12-16“ → „16.12.26“ */
		tag: (iso: string) => tag.format(new Date(iso)),
		/** 0 = Januar */
		monat: (m: number) => monat.format(Date.UTC(2026, m, 1))
	};
}
