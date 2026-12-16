import type { Rueckblick } from '#lib/typen.js';

/** Der Ausschnitt aus CUserYearInReviewStats, den wir benutzen. Steam lässt leere Felder weg. */
export interface SteamStats {
	playtime_stats?: {
		total_stats?: {
			total_playtime_seconds?: number;
			total_sessions?: number;
			deck_playtime_percentagex100?: number;
			linux_playtime_percentagex100?: number;
			steam_machine_playtime_percentagex100?: number;
			controller_playtime_percentagex100?: number;
		};
		games?: { appid: number; stats?: { total_playtime_seconds?: number } }[];
		playtime_streak?: { longest_consecutive_days?: number };
		months?: { rtime_month: number; appid?: { appid: number }[] }[];
		game_summary?: {
			appid: number;
			new_this_year?: boolean;
			demo?: boolean;
			playtest?: boolean;
			total_playtime_percentagex100?: number;
			total_sessions?: number;
			rtime_release_date?: number;
		}[];
		summary_stats?: { total_achievements?: number; total_rare_achievements?: number };
		tag_stats?: { stats?: { tag_id: number; tag_weight?: number }[] };
		by_numbers?: {
			gifts_sent?: number;
			badges_earned?: number;
			written_reviews?: number;
			forum_posts?: number;
		};
	};
}

export function wandleUm(steamid: string, name: string, stats: SteamStats): Rueckblick {
	const p = stats.playtime_stats ?? {};
	const t = p.total_stats ?? {};
	const sekunden = t.total_playtime_seconds ?? 0;
	// Exakte Zeiten gibt es nur für die zehn meistgespielten, sonst den gerundeten Anteil.
	const exakt = new Map(p.games?.map((g) => [g.appid, g.stats?.total_playtime_seconds]));

	return {
		steamid,
		name,
		sekunden,
		sitzungen: t.total_sessions ?? 0,
		spiele: (p.game_summary ?? []).map((g) => ({
			appid: g.appid,
			sekunden:
				exakt.get(g.appid) ??
				Math.round((sekunden * (g.total_playtime_percentagex100 ?? 0)) / 10_000),
			sitzungen: g.total_sessions ?? 0,
			neu: g.new_this_year ?? false,
			demo: Boolean(g.demo || g.playtest),
			erschienen: g.rtime_release_date
				? new Date(g.rtime_release_date * 1000).getUTCFullYear()
				: null
		})),
		monate: (p.months ?? []).map((m) => ({
			monat: new Date(m.rtime_month * 1000).getUTCMonth(),
			appids: (m.appid ?? []).map((a) => a.appid)
		})),
		serie: p.playtime_streak?.longest_consecutive_days ?? 0,
		erfolge: p.summary_stats?.total_achievements ?? 0,
		selteneErfolge: p.summary_stats?.total_rare_achievements ?? 0,
		geschenke: p.by_numbers?.gifts_sent ?? 0,
		badges: p.by_numbers?.badges_earned ?? 0,
		beitraege: (p.by_numbers?.written_reviews ?? 0) + (p.by_numbers?.forum_posts ?? 0),
		anteilLinux:
			((t.linux_playtime_percentagex100 ?? 0) +
				(t.deck_playtime_percentagex100 ?? 0) +
				(t.steam_machine_playtime_percentagex100 ?? 0)) /
			10_000,
		anteilController: (t.controller_playtime_percentagex100 ?? 0) / 10_000,
		tags: Object.fromEntries(
			(p.tag_stats?.stats ?? []).map((s) => [String(s.tag_id), s.tag_weight ?? 0])
		)
	};
}
