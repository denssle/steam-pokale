import { formate } from '../format.js';

const f = formate('de-DE', { unterEiner: 'unter 1 Min.', min: 'Min.', std: 'Std.' });
const { anzahl, dauer, prozent, zahl, aufzaehlung } = f;

function arbeitswochen(wochen: number): string {
	if (wochen === 0) return 'Nicht mal eine halbe Arbeitswoche, und das reicht hier schon.';
	if (wochen === 1) return 'Das ist eine Arbeitswoche, unbezahlt.';
	return `Das sind ${zahl(wochen)} Arbeitswochen, unbezahlt.`;
}

// Was in [eckigen Klammern] steht, wird zum Link (Satz.svelte).
export const de = {
	f,
	seite: 'Steam-Pokale',
	spieler: (ziffern: string) => `Spieler ${ziffern}`,
	spiel: (appid: number) => `Spiel Nr. ${appid}`,
	anmelden: 'Mit Steam anmelden',
	abmelden: 'Abmelden',
	anmeldung: 'Anmeldung',
	zuDenFreunden: 'Zu deinen Freunden',
	verleihen: 'Pokale verleihen',
	fuss: 'Privates Spaßprojekt, gehört nicht zu Valve oder Steam. Wir lesen nur öffentliche Rückblicke und vergessen sie nach höchstens einer Stunde.',
	datenschutzLink: 'Datenschutz & Kontakt',
	quellcode: 'Nachsehen, was wir hier treiben: [Quellcode auf GitHub]',

	fehlerseite: {
		weg: {
			titel: 'Hier steht kein Pokal',
			erklaerung: 'Diese Seite gibt es nicht. Vielleicht ist der Link unterwegs kaputtgegangen.'
		},
		kaputt: {
			titel: 'Da ist uns was vom Regal gefallen',
			erklaerung: 'Das war unser Fehler, nicht deiner. Versuch es gleich noch mal.'
		},
		einladungWeg: {
			titel: 'Die Einladung ist abgelaufen',
			erklaerung:
				'Nach 60 Tagen ohne neuen Beitritt räumen wir offene Einladungen weg, leere sofort. Frag nach einem neuen Link.'
		},
		zuViele: {
			titel: 'Erst mal genug Einladungen',
			erklaerung:
				'Du hast schon 20 offene Einladungen. Alte verfallen 60 Tage nach dem letzten Beitritt.'
		},
		zurueck: 'Zur Startseite'
	},

	datenschutz: {
		titel: 'Datenschutz & Kontakt',
		vorspann: 'Kein Tracking, keine Werbung, keine Datenbank. Hier steht, was trotzdem passiert.',
		kontakt: 'Wer dahintersteckt',
		kontaktText:
			'Das ist ein privates Spaßprojekt ohne Einnahmen. Bei Fragen, Beschwerden oder Lob schreib einfach eine E-Mail.',
		abschnitte: [
			{
				titel: 'Was wir bei Steam nachsehen',
				href: 'https://store.steampowered.com/replay',
				absaetze: [
					'Für eine Runde fragen wir bei Steam den Rückblick, den Namen und das Profilbild der Leute ab. Das sind nur Daten, die bei Steam öffentlich sind. Spielzeiten, Spiele und Erfolge zeigen wir dann allen, die den Link zur Runde haben.',
					'Wenn du dich anmeldest, fragen wir zusätzlich deine Freundesliste ab und sehen nach, wer den Rückblick freigegeben hat. Wer es nicht getan hat, steht nur für dich sichtbar auf der Freundesseite.',
					'Das alles liegt nur im Arbeitsspeicher und ist nach höchstens einer Stunde weg. Bei einer Anfrage an Steam geben wir nur SteamIDs und Kennungen von Bildern und Spielen weiter, nichts über dich als Besucher.'
				]
			},
			{
				titel: 'Du willst hier nicht auftauchen?',
				href: 'https://store.steampowered.com/replay',
				absaetze: [
					'Stell deinen Rückblick auf [Steam Replay] auf „Nur Freunde“ oder „Privat“. Spätestens nach einer Stunde zeigen wir ihn nicht mehr, auch nicht in alten Runden. Dein Name und dein Bild können in einer Runde weiter auftauchen, wenn jemand den Link mit deiner SteamID öffnet.'
				]
			},
			{
				titel: 'Anmeldung und Cookies',
				href: 'https://store.steampowered.com/privacy_agreement/',
				absaetze: [
					'Wer nur vorbeischaut, bekommt kein Cookie. Deshalb gibt es auch kein Banner.',
					'Beim Anmelden schicken wir dich zu Steam. Dein Passwort sieht nur Steam, wir erfahren nur deine SteamID. Dort gilt die [Datenschutzerklärung von Valve].',
					'Dabei entstehen zwei Cookies: eines für den Weg zu Steam und zurück, das sich auch die Runde oder Einladung merkt, bei der du mitmachen willst, und nach zehn Minuten verfällt, und eines, das dich zwölf Stunden angemeldet hält. So lange merkt sich unser Server deine SteamID im Arbeitsspeicher. Beim Abmelden löschen wir beides sofort.',
					'Stellst du die Sprache um, merkt sich das ein drittes Cookie ein Jahr lang. Spitznamen speichert dein Browser bei sich, wir bekommen sie nie.'
				]
			},
			{
				titel: 'Offene Einladungen',
				href: '/datenschutz',
				absaetze: [
					'Für offene Einladungen speichern wir auf unserem Server, wer dabei ist (nur SteamIDs), wer die Einladung angelegt hat, das Jahr, einen Namen, falls die Person einen vergibt, und wann zuletzt jemand beigetreten ist. Namen, Bilder und Rückblicke holen wir weiterhin frisch bei Steam.',
					'Beitreten kann man nur selbst, mit Steam-Login. Wer eine Einladung anlegt, nimmt die Leute aus der Runde mit und kann andere wieder entfernen. Austreten kannst du jederzeit selbst, dann ist deine SteamID sofort aus der Einladung raus.',
					'60 Tage nach dem letzten Beitritt löschen wir die Einladung komplett, eine leere sofort.'
				]
			},
			{
				titel: 'IP-Adresse und Server',
				href: 'https://uberspace.de/de/about/privacy/',
				absaetze: [
					'Deine IP-Adresse brauchen wir, um dir die Seite zu schicken. Außerdem zählen wir damit höchstens eine Minute lang mit, wie oft du Anfragen an Steam auslöst, damit niemand die Seite lahmlegt. Danach ist sie vergessen.',
					'Die Seite läuft bei Uberspace. Uberspace kürzt IP-Adressen in seinen Logs, mehr dazu in der [Datenschutzerklärung von Uberspace]. Geht bei uns etwas schief, schreiben wir nur die Fehlermeldung mit, ohne SteamID und ohne IP-Adresse.'
				]
			},
			{
				titel: 'Was wir zählen',
				href: '/chronik',
				absaetze: [
					'Wir führen eine Strichliste: wie oft am Tag die Startseite und Runden geöffnet werden, sich jemand anmeldet oder einer Runde beitritt. Gespeichert werden nur der Tag und die Zahlen, nicht wer es war. Alles davon steht offen in der [Vereinschronik], dort kannst du dich auch rausnehmen.'
				]
			},
			{
				titel: 'Deine Rechte',
				href: 'https://github.com/denssle/steam-pokale',
				absaetze: [
					'Du kannst Auskunft, Berichtigung, Löschung oder eine Einschränkung verlangen und der Verarbeitung widersprechen. Eine E-Mail genügt. Beschweren kannst du dich auch bei einer Datenschutz-Aufsichtsbehörde.',
					'Rechtsgrundlage ist unser berechtigtes Interesse, eine kleine Seite zum Vergleichen öffentlicher Rückblicke anzubieten und am Laufen zu halten (Art. 6 Abs. 1 Buchst. f DSGVO).',
					'Du musst uns das alles nicht glauben: Der [Quellcode] ist öffentlich.'
				]
			}
		]
	},

	chronik: {
		titel: 'Vereinschronik',
		vorspann: 'Was hier so los ist. Nur Strichliste, keine Namen.',
		tag: 'Tag',
		spalten: {
			start: 'Startseite',
			runden: 'Runden',
			anmeldungen: 'Logins',
			beitritte: 'Beitritte'
		},
		seit: (tag: string) => `Seit ${tag}`,
		leer: 'Noch ist nichts passiert. Das wird schon.',
		erklaerung:
			'Wir zählen, wie oft am Tag etwas passiert, und merken uns nicht, wer es war. Wer eine Seite zweimal lädt, zählt deshalb doppelt. Du kannst dich rausnehmen, das merkt sich dann ein Cookie ein Jahr lang.',
		ausgenommen: 'Du wirst in diesem Browser nicht mitgezählt.',
		ohneMich: 'Mich nicht mitzählen',
		wiederMit: 'Mich wieder mitzählen'
	},

	einladung: {
		anlegen: 'Als offene Einladung teilen',
		anlegenHinweis:
			'Eine offene Einladung hat einen festen Link. Wer will, tritt mit Steam-Login selbst bei, und alle sehen immer den aktuellen Stand.',
		kennzeichen: 'Offene Einladung',
		beitreten: 'Beitreten',
		beitretenAngemeldet: 'Du bist noch nicht dabei. Ein Klick genügt, der Link bleibt derselbe.',
		dabei:
			'Du bist dabei. Alle mit diesem Link sehen dich ab jetzt, du musst nichts weiterschicken.',
		austreten: 'Austreten',
		kopieren: 'Einladungslink kopieren',
		bis: (tag: string) => `Gilt bis ${tag}. Jeder Beitritt verlängert um 60 Tage.`,
		verwalten: 'Einladung verwalten',
		name: 'Name der Einladung',
		namePlatzhalter: 'z. B. Silvester-Stammtisch',
		nameHinweis:
			'Steht oben und in der Vorschau, wenn jemand den Link teilt. Leer lassen für keinen Namen.',
		speichern: 'Speichern',
		entfernen: 'Entfernen',
		entfernenAus: (name: string) => `${name} aus der Einladung entfernen`,
		zuViele: 'Zu viele offene Einladungen',
		meine: (n: number) =>
			n === 1 ? 'Deine offene Einladung' : `Deine ${zahl(n)} offenen Einladungen`,
		vonDir: 'von dir angelegt',
		gilt: (tag: string) => `gilt bis ${tag}`
	},

	start: {
		beschreibung: (jahr: number) =>
			`Vergleicht eure Steam-Rückblicke ${jahr} und verleiht Pokale, um die niemand gebeten hat.`,
		bild: 'Fünf Pokale auf einem Regal, darüber steht: Steam-Pokale',
		titel: 'Wer hat am würdevollsten seine Zeit verzockt?',
		vorspann: (jahr: number) =>
			`Steam zeigt jedem seinen Rückblick ${jahr}. Hier kommen sie nebeneinander, und dann gibt es Pokale, um die niemand gebeten hat.`,
		patzer: 'Die Anmeldung bei Steam hat nicht geklappt. Versuch es noch mal.',
		anmeldeHinweis: 'Dann suchen wir deine Freunde selbst zusammen. Dein Passwort sieht nur Steam.',
		ohneLogin:
			'Die Anmeldung ist gerade außer Betrieb. Geteilte Runden lassen sich trotzdem ansehen.',
		freigeben: 'So gibst du deinen Rückblick frei',
		schritte: [
			'[Steam Replay] öffnen und anmelden.',
			'Ganz unten die Sichtbarkeit auf „Öffentlich“ stellen. „Nur Freunde“ reicht nicht.',
			'Hier anmelden und Freunde aussuchen, die das auch schon getan haben.'
		],
		raus: 'Keine Lust mehr? Stell ihn wieder um, dann bist du spätestens nach einer Stunde raus.'
	},

	freunde: {
		titel: 'Wer tritt an?',
		selbstZu:
			'Dein eigener Rückblick ist noch unter Verschluss. Stell ihn unten auf [Steam Replay] auf „Öffentlich“ und lade die Seite nach einer halben Minute neu.',
		listePrivat: 'Steam verrät uns deine Freunde nicht',
		listePrivatText:
			'Deine Freundesliste ist nicht öffentlich. Du kannst das in den [Privatsphäre-Einstellungen] ändern.',
		listeFehler: 'Steam antwortet gerade nicht',
		listeFehlerText: 'Lade die Seite gleich noch mal.',
		offen: (n: number) => `${anzahl(n, 'Freund hat', 'Freunde haben')} freigegeben`,
		gesetzt: (plaetze: number) => `Du bist gesetzt. Dazu passen noch bis zu ${plaetze} Leute.`,
		zuViele: (n: number) => `Zu viele. Nimm ${n} wieder raus.`,
		spitzname: 'Spitzname',
		spitznameFuer: (name: string) => `Spitzname für ${name}`,
		spitznamenHinweis:
			'Mit dem Stift vergibst du Spitznamen. Die bleiben in deinem Browser: Wir bekommen sie nicht, und in geteilten Links stehen sie auch nicht.',
		niemand: 'Noch hat niemand freigegeben',
		niemandText: 'Da hilft nur Gruppenzwang.',
		zu: (n: number) =>
			(n === 1
				? 'Ein Freund hält den Rückblick noch unter Verschluss oder hat keinen.'
				: `${zahl(n)} Freunde halten den Rückblick noch unter Verschluss oder haben keinen.`) +
			' Frische Freigaben tauchen hier nach spätestens zehn Minuten auf.',
		werFehlt: 'Wer fehlt?',
		anschreiben: 'Anschreiben',
		anschreibenAn: (name: string) => `${name} bei Steam anschreiben`,
		anschreibenHinweis:
			'„Anschreiben“ kopiert den Aufruf und öffnet den Chat in der Steam-App. Dort nur noch einfügen. Ohne App führt der Name zum Profil.',
		kopieren: 'Aufruf für den Gruppenchat kopieren',
		kopiert: 'Kopiert',
		aufruf: (adresse: string) =>
			`Stell deinen Steam-Rückblick auf „Öffentlich“ (https://store.steampowered.com/replay, ganz unten), dann gibt es Pokale: ${adresse}`,
		fehler: (n: number) =>
			`${anzahl(n, 'Rückblick ließ', 'Rückblicke ließen')} sich gerade nicht prüfen. Lade die Seite in einer Minute neu.`,
		ungeprueft: (n: number) =>
			`Du hast sehr viele Freunde, ${zahl(n)} davon haben wir nicht geprüft.`
	},

	runde: {
		titel: (jahr: number) => `Pokalverleihung ${jahr}`,
		angetreten: (namen: string[]) => `Angetreten: ${aufzaehlung(namen)}.`,
		niemand: 'Noch ist niemand angetreten.',
		kopieren: 'Link zur Runde kopieren',
		kopiert: 'Link kopiert',
		// Der Name steht jeweils davor.
		privat:
			' hält den Rückblick unter Verschluss. Unten auf [Steam Replay] auf „Öffentlich“ stellen, kurz warten, neu laden.',
		fehler: ': Steam hat gerade keinen Rückblick geliefert. Lade die Seite gleich noch mal.',
		jahre: 'Jahr',
		mitmachen: 'Mitmachen',
		mitmachenHinweis:
			'Dafür meldest du dich kurz bei Steam an. Dein Rückblick muss auf „Öffentlich“ stehen.',
		mitmachenAngemeldet: 'Du bist hier noch nicht dabei. Ein Klick genügt.',
		voll: 'Die Runde ist voll, mehr als zwölf passen nicht an den Stammtisch.',
		neuDabei:
			'Du bist dabei! Das steht aber nur in deinem Link: Kopier ihn und schick ihn zurück in die Gruppe.',
		tabelle: 'Tabelle',
		platz: 'Platz',
		name: 'Name',
		zeit: 'Zeit',
		spiele: 'Spiele',
		serie: 'Serie',
		erfolge: 'Erfolge',
		liebling: 'Lieblingsspiel',
		rang: (n: number) => `${n}.`,
		tage: (n: number) => `${zahl(n)} T.`,
		lieblingszeit: (sekunden: number, anteil: number) =>
			`${dauer(sekunden)}, ${prozent(anteil)} der Spielzeit`,
		mehr: (serie: number, erfolge: number, liebling: string | null) =>
			[
				`Serie: ${anzahl(serie, 'Tag', 'Tage')}`,
				anzahl(erfolge, 'Erfolg', 'Erfolge'),
				...(liebling ? [`am liebsten ${liebling}`] : [])
			].join(' · '),
		pokale: 'Die Pokale',
		trost: (namen: string[]) =>
			`Trostpreis: Für ${aufzaehlung(namen)} gibt es eine Bockwurst. Dabei sein ist alles.`,
		allein: 'Allein gewinnt man keine Pokale',
		alleinText: 'Such dir bei deinen Freunden noch Gegner aus, dann wird verliehen.',
		seelenverwandt: 'Seelenverwandt',
		kulturschock: 'Kulturschock',
		geschmackstest: 'Geschmackstest',
		aehnlich: (a: string, b: string) => `So ähnlich ist der Genre-Geschmack von ${a} und ${b}.`,
		gemeinsam: 'Das habt ihr gemeinsam',
		selberMonat: (monate: string[]) => `Im selben Monat gespielt: ${aufzaehlung(monate)}.`,
		nieGleichzeitig: 'Nie im selben Monat gespielt. Schön aneinander vorbei.',
		nichtsGemeinsam: 'Kein einziges Spiel. Worüber redet ihr eigentlich?'
	},

	pokale: {
		vollzeit: {
			titel: 'Vollzeitstelle',
			wofuer: 'Meiste Spielzeit',
			text: (sekunden: number, wochen: number) =>
				`${dauer(sekunden)} gespielt. ${arbeitswochen(wochen)}`
		},
		monogam: {
			titel: 'Treue Seele',
			wofuer: 'Größter Anteil für ein einziges Spiel',
			text: (anteil: number, spiel: string) =>
				`${prozent(anteil)} der Zeit nur ${spiel}. Andere Spiele wissen Bescheid.`
		},
		probiert: {
			titel: 'Nur mal probiert',
			wofuer: 'Meiste Spiele, die genau einmal gestartet wurden',
			text: (n: number) => `${anzahl(n, 'Spiel', 'Spiele')} gestartet und nie wiedergekommen.`
		},
		buffet: {
			titel: 'Buffetfräse',
			wofuer: 'Meiste verschiedene Spiele',
			text: (n: number) => `${anzahl(n, 'Spiel', 'Spiele')} auf dem Teller gehabt.`
		},
		serie: {
			titel: 'Dauerbrenner',
			wofuer: 'Längste Serie am Stück',
			text: (n: number) => `${anzahl(n, 'Tag', 'Tage')} hintereinander gespielt.`
		},
		sitzfleisch: {
			titel: 'Sitzfleisch',
			wofuer: 'Längste Sitzung im Schnitt',
			text: (sekunden: number) => `${dauer(sekunden)} pro Sitzung. Im Schnitt!`
		},
		drehtuer: {
			titel: 'Drehtür',
			wofuer: 'Meiste Spielstarts',
			text: (n: number) => `${zahl(n)}-mal „nur kurz“ reingeschaut.`
		},
		archaeologie: {
			titel: 'Grabungsleitung',
			wofuer: (jahre: number) => `Meiste Zeit in Spielen ab ${jahre} Jahren`,
			text: (sekunden: number, spiel: string, erschienen: number) =>
				`${dauer(sekunden)} in Antiquitäten, allen voran ${spiel} (${erschienen}).`
		},
		neuland: {
			titel: 'Immer was Neues',
			wofuer: 'Meiste Spiele zum ersten Mal gespielt',
			text: (n: number) =>
				`${anzahl(n, 'Neuzugang', 'Neuzugänge')}. Der Stapel der Schande wächst mit.`
		},
		erfolge: {
			titel: 'Streberurkunde',
			wofuer: 'Meiste Erfolge',
			text: (n: number) => `${anzahl(n, 'Erfolg', 'Erfolge')} freigeschaltet.`
		},
		selten: {
			titel: 'Seltener Vogel',
			wofuer: 'Meiste seltene Erfolge',
			text: (n: number) => `${anzahl(n, 'Erfolg', 'Erfolge')}, die sonst kaum jemand hat.`
		},
		geschenke: {
			titel: 'Weihnachtswunder',
			wofuer: 'Meiste verschenkte Spiele',
			text: (n: number) =>
				`${anzahl(n, 'Geschenk', 'Geschenke')} verschickt. Bitte alle mal nett sein.`
		},
		badges: {
			titel: 'Lametta am Revers',
			wofuer: 'Meiste neue Badges',
			text: (n: number) => `${anzahl(n, 'Badge', 'Badges')} verdient. Das klimpert beim Gehen.`
		},
		linux: {
			titel: 'Pinguin am Bande',
			wofuer: 'Größter Anteil unter Linux, auf Deck oder Steam Machine',
			text: (anteil: number) => `${prozent(anteil)} der Spielzeit ohne Windows.`
		},
		sofa: {
			titel: 'Sofaplatz',
			wofuer: 'Größter Anteil mit Controller',
			text: (anteil: number) => `${prozent(anteil)} der Spielzeit mit Controller in der Hand.`
		},
		stammtisch: {
			titel: 'Stammtischrede',
			wofuer: 'Meiste Rezensionen und Forenbeiträge',
			text: (n: number) => `${anzahl(n, 'Wortmeldung', 'Wortmeldungen')} auf Steam.`
		}
	}
};

/** Jede weitere Sprache muss genau diese Texte liefern, sonst meckert die Typprüfung. */
export type Texte = typeof de;
