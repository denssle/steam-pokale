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
	fuss: 'A private just-for-fun project, not affiliated with Valve or Steam. We only read public Replays and forget them after an hour at most.',
	datenschutzLink: 'Privacy & contact',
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
		einladungWeg: {
			titel: 'This invitation has expired',
			erklaerung:
				'We clear out open invitations 60 days after the last person joined, empty ones right away. Ask for a new link.'
		},
		zuViele: {
			titel: 'That’s enough invitations for now',
			erklaerung:
				'You already have 20 open invitations. Old ones expire 60 days after the last person joined.'
		},
		zurueck: 'Back to the start'
	},

	datenschutz: {
		titel: 'Privacy & contact',
		vorspann: 'No tracking, no ads, no database. Here’s what happens anyway.',
		kontakt: 'Who’s behind this',
		kontaktText:
			'This is a private just-for-fun project that makes no money. For questions, complaints or praise, just send an email.',
		abschnitte: [
			{
				titel: 'What we look up on Steam',
				href: 'https://store.steampowered.com/replay',
				absaetze: [
					'For a round, we ask Steam for people’s Replay, name and profile picture. We only get data that is public on Steam. Playtimes, games and achievements are then visible to everyone who has the link to the round.',
					'If you sign in, we also fetch your friends list and check who has made their Replay public. Anyone who hasn’t is listed on the friends page, where only you can see it.',
					'All of this is kept in memory only and is gone after an hour at most. When we ask Steam, we only pass on SteamIDs and the identifiers of pictures and games, nothing about you as a visitor.'
				]
			},
			{
				titel: 'Don’t want to show up here?',
				href: 'https://store.steampowered.com/replay',
				absaetze: [
					'Set your Replay to “Friends Only” or “Private” on [Steam Replay]. Within an hour we’ll stop showing it, even in old rounds. Your name and picture can still appear in a round if someone opens a link containing your SteamID.'
				]
			},
			{
				titel: 'Signing in and cookies',
				href: 'https://store.steampowered.com/privacy_agreement/',
				absaetze: [
					'If you’re just looking around, you get no cookies. That’s why there’s no banner either.',
					'To sign in, we send you to Steam. Only Steam sees your password, all we learn is your SteamID. While you’re there, [Valve’s privacy policy] applies.',
					'This creates two cookies: one for the trip to Steam and back, which also remembers the round or invitation you want to join and expires after ten minutes, and one that keeps you signed in for twelve hours. For that long, our server keeps your SteamID in memory. We delete both as soon as you sign out.',
					'If you switch the language, a third cookie remembers that for a year. Nicknames are stored by your own browser, we never get them.'
				]
			},
			{
				titel: 'Open invitations',
				href: '/datenschutz',
				absaetze: [
					'For open invitations we store on our server who is in (SteamIDs only), who created the invitation, the year, a name if they give it one, and when someone last joined. Names, pictures and Replays are still fetched fresh from Steam.',
					'You can only join yourself, by signing in with Steam. Whoever creates an invitation brings along the people from the round and can remove others again. You can leave at any time yourself, and your SteamID is out of the invitation straight away.',
					'60 days after the last person joined we delete the invitation completely, an empty one right away.'
				]
			},
			{
				titel: 'IP address and server',
				href: 'https://uberspace.de/en/about/privacy/',
				absaetze: [
					'We need your IP address to send you the page. We also use it to count, for one minute at most, how many requests to Steam you trigger, so that nobody can bring the site down. After that it’s forgotten.',
					'The site is hosted by Uberspace. Uberspace shortens IP addresses in its logs, see [Uberspace’s privacy policy]. If something goes wrong on our side, we only log the error message, without SteamID or IP address.'
				]
			},
			{
				titel: 'What we count',
				href: '/chronik',
				absaetze: [
					'We keep a tally: how often per day the home page and rounds are opened, and how often someone signs in or joins a round. We only store the day and the numbers, not who it was. You can see all of it in the [club chronicle], and opt out there too.'
				]
			},
			{
				titel: 'Your rights',
				href: 'https://github.com/denssle/steam-pokale',
				absaetze: [
					'You can ask for access, correction, deletion or restriction, and you can object to the processing. An email is enough. You can also complain to a data protection authority.',
					'The legal basis is our legitimate interest in offering and running a small site for comparing public Replays (Art. 6(1)(f) GDPR).',
					'You don’t have to take our word for any of this: the [source code] is public.'
				]
			}
		]
	},

	chronik: {
		titel: 'Club chronicle',
		vorspann: 'What’s been going on around here. Just a tally, no names.',
		tag: 'Day',
		spalten: {
			start: 'Home page',
			runden: 'Rounds',
			anmeldungen: 'Logins',
			beitritte: 'Joins'
		},
		seit: (tag) => `Since ${tag}`,
		leer: 'Nothing has happened yet. Give it time.',
		erklaerung:
			'We count how often something happens each day and don’t remember who it was. Loading a page twice therefore counts twice. You can opt out, and a cookie will remember that for a year.',
		ausgenommen: 'You’re not being counted in this browser.',
		ohneMich: 'Don’t count me',
		wiederMit: 'Count me again'
	},

	einladung: {
		anlegen: 'Share as open invitation',
		anlegenHinweis:
			'An open invitation has a fixed link. Anyone who wants to joins themselves by signing in with Steam, and everyone always sees the latest line-up.',
		kennzeichen: 'Open invitation',
		beitreten: 'Join',
		beitretenAngemeldet: 'You’re not in yet. One click will do, and the link stays the same.',
		dabei: 'You’re in. Everyone with this link sees you now, no need to send anything around.',
		austreten: 'Leave',
		kopieren: 'Copy invitation link',
		bis: (tag) => `Valid until ${tag}. Every new member adds another 60 days.`,
		verwalten: 'Manage invitation',
		name: 'Name of the invitation',
		namePlatzhalter: 'e.g. New Year’s get-together',
		nameHinweis:
			'Shown at the top and in the preview when someone shares the link. Leave empty for no name.',
		speichern: 'Save',
		entfernen: 'Remove',
		entfernenAus: (name) => `Remove ${name} from the invitation`,
		zuViele: 'Too many open invitations',
		meine: (n) => (n === 1 ? 'Your open invitation' : `Your ${zahl(n)} open invitations`),
		vonDir: 'created by you',
		gilt: (tag) => `valid until ${tag}`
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
		jahre: 'Year',
		mitmachen: 'Join in',
		mitmachenHinweis:
			'You’ll sign in with Steam for this. Your Replay needs to be set to “Public”.',
		mitmachenAngemeldet: 'You’re not in this round yet. One click will do.',
		voll: 'This round is full, our table only seats twelve.',
		neuDabei: 'You’re in! But only your link knows that: copy it and send it back to the group.',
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
		lieblingszeit: (sekunden, anteil) => `${dauer(sekunden)}, ${prozent(anteil)} of playtime`,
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
		badges: {
			titel: 'Chest Full of Medals',
			wofuer: 'Most new badges',
			text: (n) => `${anzahl(n, 'badge', 'badges')} earned. You can hear them coming.`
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
