import { formate } from '../format.js';
import type { Texte } from './de.js';

const f = formate('en-GB', { unterEiner: 'under 1 min', min: 'min', std: 'h' });
const { anzahl, dauer, prozent, zahl, aufzaehlung } = f;

function arbeitswochen(wochen: number): string {
	if (wochen === 0) return 'Not even half a working week, and that’s all it took to win.';
	if (wochen === 1) return 'That’s a full working week, unpaid.';
	return `That’s ${zahl(wochen)} working weeks, unpaid.`;
}

function ordnungszahl(n: number): string {
	const endung = { one: 'st', two: 'nd', few: 'rd' } as Record<string, string>;
	return `${n}${endung[new Intl.PluralRules('en-GB', { type: 'ordinal' }).select(n)] ?? 'th'}`;
}

export const en: Texte = {
	f,
	seite: 'Steam Trophies',
	spieler: (ziffern) => `Player ${ziffern}`,
	spiel: (appid) => `Game no. ${appid}`,
	anmelden: 'Sign in with Steam',
	abmelden: 'Sign out',
	anmeldung: 'Sign in',
	zuDenFreunden: 'Go to your friends',
	verleihen: 'Hand out trophies',
	fuss: 'A private just-for-fun project, not affiliated with Valve or Steam. We only read Replays whose owners have set them to “Public”, and keep them in memory for an hour at most. Our server fetches the profile pictures, so your browser doesn’t talk to Steam for them. Signing in sets a cookie that expires after twelve hours. Switching the language sets one that remembers your choice for a year.',
	quellcode: 'See what we’re up to: [source code on GitHub]',

	fehlerseite: {
		weg: {
			titel: 'No trophy on this shelf',
			erklaerung: 'This page doesn’t exist. Perhaps the link got damaged in transit.'
		},
		kaputt: {
			titel: 'Something fell off our shelf',
			erklaerung: 'That was our fault, not yours. Try again in a moment.'
		},
		zurueck: 'Back to the start'
	},

	start: {
		beschreibung: (jahr) =>
			`Compares your Steam Replays for ${jahr} and hands out trophies nobody asked for.`,
		bild: 'Five trophies on a shelf below the words: Steam Trophies',
		titel: 'Who wasted their time with the most dignity?',
		vorspann: (jahr) =>
			`Steam shows everyone their own Replay for ${jahr}. Here they go side by side, and then we hand out trophies nobody asked for.`,
		patzer: 'Signing in with Steam didn’t work. Give it another go.',
		anmeldeHinweis: 'Then we’ll round up your friends for you. Only Steam ever sees your password.',
		ohneLogin:
			'Signing in is out of order right now. You can still view rounds others have shared.',
		freigeben: 'How to share your Replay',
		schritte: [
			'Open [Steam Replay] and sign in.',
			'At the very bottom, set the visibility to “Public”. “Friends Only” won’t do.',
			'Sign in here and pick friends who have done the same.'
		],
		raus: 'Had enough? Switch it back and you’ll be gone within an hour.'
	},

	freunde: {
		titel: 'Who’s competing?',
		selbstZu:
			'Your own Replay is still under lock and key. Set it to “Public” at the bottom of [Steam Replay] and reload this page after half a minute.',
		listePrivat: 'Steam won’t tell us who your friends are',
		listePrivatText:
			'Your friends list isn’t public. You can change that in your [privacy settings].',
		listeFehler: 'Steam isn’t answering right now',
		listeFehlerText: 'Reload the page in a moment.',
		offen: (n) => `${anzahl(n, 'friend has', 'friends have')} gone public`,
		gesetzt: (plaetze) => `You’re in. There’s room for up to ${plaetze} more.`,
		zuViele: (n) => `Too many. Take ${n} back out.`,
		spitzname: 'Nickname',
		spitznameFuer: (name) => `Nickname for ${name}`,
		spitznamenHinweis:
			'Use the pencil to hand out nicknames. They stay in your browser: we never get them, and they don’t show up in shared links either.',
		niemand: 'Nobody has gone public yet',
		niemandText: 'Only peer pressure can help now.',
		zu: (n) =>
			(n === 1
				? 'One friend is keeping their Replay locked away or doesn’t have one.'
				: `${zahl(n)} friends are keeping their Replays locked away or don’t have one.`) +
			' Newly shared ones show up here within ten minutes.',
		werFehlt: 'Who’s missing?',
		anschreiben: 'Message',
		anschreibenAn: (name) => `Message ${name} on Steam`,
		anschreibenHinweis:
			'“Message” copies the nudge and opens the chat in the Steam app. All you have to do is paste it. No app? The name takes you to their profile.',
		kopieren: 'Copy a nudge for the group chat',
		kopiert: 'Copied',
		aufruf: (adresse) =>
			`Set your Steam Replay to “Public” (https://store.steampowered.com/replay, at the very bottom) and there’ll be trophies: ${adresse}`,
		fehler: (n) =>
			`${anzahl(n, 'Replay', 'Replays')} couldn’t be checked just now. Reload the page in a minute.`,
		ungeprueft: (n) => `You have an awful lot of friends, and we didn’t check ${zahl(n)} of them.`
	},

	runde: {
		titel: (jahr) => `Trophy Ceremony ${jahr}`,
		angetreten: (namen) => `Competing: ${aufzaehlung(namen)}.`,
		niemand: 'Nobody has shown up yet.',
		kopieren: 'Copy link to this round',
		kopiert: 'Link copied',
		privat:
			' is keeping their Replay locked away. Set it to “Public” at the bottom of [Steam Replay], wait a moment, reload.',
		fehler: ': Steam didn’t hand over a Replay just now. Reload the page in a moment.',
		tabelle: 'Standings',
		platz: 'Rank',
		name: 'Name',
		zeit: 'Time',
		spiele: 'Games',
		serie: 'Streak',
		erfolge: 'Achievements',
		liebling: 'Favourite game',
		rang: ordnungszahl,
		tage: (n) => `${zahl(n)} d`,
		mehr: (serie, erfolge, liebling) =>
			[
				`Streak: ${anzahl(serie, 'day', 'days')}`,
				anzahl(erfolge, 'achievement', 'achievements'),
				...(liebling ? [`favourite: ${liebling}`] : [])
			].join(' · '),
		pokale: 'The trophies',
		trost: (namen) =>
			`Consolation prize: a sausage for ${aufzaehlung(namen)}. It’s the taking part that counts.`,
		allein: 'You can’t win trophies on your own',
		alleinText: 'Pick some rivals from your friends and the ceremony can begin.',
		seelenverwandt: 'Soulmates',
		kulturschock: 'Culture shock',
		geschmackstest: 'Taste test',
		aehnlich: (a, b) => `That’s how similar ${a} and ${b} are in their taste in genres.`,
		gemeinsam: 'What you have in common',
		selberMonat: (monate) => `Played in the same month: ${aufzaehlung(monate)}.`,
		nieGleichzeitig: 'Never played in the same month. Ships in the night.',
		nichtsGemeinsam: 'Not a single game. What do you even talk about?'
	},

	pokale: {
		vollzeit: {
			titel: 'Full-Time Job',
			wofuer: 'Most time played',
			text: (sekunden, wochen) => `${dauer(sekunden)} played. ${arbeitswochen(wochen)}`
		},
		monogam: {
			titel: 'Faithful Soul',
			wofuer: 'Largest share for a single game',
			text: (anteil, spiel) =>
				`${prozent(anteil)} of the time on ${spiel} alone. The other games know.`
		},
		probiert: {
			titel: 'Just a Taste',
			wofuer: 'Most games launched exactly once',
			text: (n) => `${anzahl(n, 'game', 'games')} launched, never to be seen again.`
		},
		buffet: {
			titel: 'Buffet Raider',
			wofuer: 'Most different games',
			text: (n) => `${anzahl(n, 'game', 'games')} on the plate.`
		},
		serie: {
			titel: 'Eternal Flame',
			wofuer: 'Longest daily streak',
			text: (n) => `Played ${anzahl(n, 'day', 'days')} in a row.`
		},
		sitzfleisch: {
			titel: 'Buns of Steel',
			wofuer: 'Longest average session',
			text: (sekunden) => `${dauer(sekunden)} per session. On average!`
		},
		drehtuer: {
			titel: 'Revolving Door',
			wofuer: 'Most game launches',
			text: (n) => `Popped in “just for a minute” ${anzahl(n, 'time', 'times')}.`
		},
		archaeologie: {
			titel: 'Head of Excavations',
			wofuer: (jahre) => `Most time in games at least ${jahre} years old`,
			text: (sekunden, spiel, erschienen) =>
				`${dauer(sekunden)} among the antiques, above all ${spiel} (${erschienen}).`
		},
		neuland: {
			titel: 'Ooh, Shiny',
			wofuer: 'Most games played for the first time',
			text: (n) => `${anzahl(n, 'new arrival', 'new arrivals')}. The pile of shame keeps growing.`
		},
		erfolge: {
			titel: 'Teacher’s Pet',
			wofuer: 'Most achievements',
			text: (n) => `${anzahl(n, 'achievement', 'achievements')} unlocked.`
		},
		selten: {
			titel: 'Rare Bird',
			wofuer: 'Most rare achievements',
			text: (n) => `${anzahl(n, 'achievement', 'achievements')} hardly anyone else has.`
		},
		geschenke: {
			titel: 'Christmas Miracle',
			wofuer: 'Most games given away',
			text: (n) => `${anzahl(n, 'gift', 'gifts')} sent. Everyone be nice to them.`
		},
		linux: {
			titel: 'Order of the Penguin',
			wofuer: 'Largest share on Linux, Deck or Steam Machine',
			text: (anteil) => `${prozent(anteil)} of playtime without Windows.`
		},
		sofa: {
			titel: 'Best Seat on the Sofa',
			wofuer: 'Largest share with a controller',
			text: (anteil) => `${prozent(anteil)} of playtime with a controller in hand.`
		},
		stammtisch: {
			titel: 'Pub Philosopher',
			wofuer: 'Most reviews and forum posts',
			text: (n) => `${anzahl(n, 'contribution', 'contributions')} to the discourse on Steam.`
		}
	}
};
