// End-of-season data. Edit ../../data/season-2026.json, not this file.
import raw from "../../data/season-2026.json";

export type SeasonTeam = {
  rank: number;
  team: string;
  owner: string;
  abbr: string;
  color: string;
  record: string;
  pf: number;
  pa: number;
  streak: string;
};

export type QuarterfinalGame = {
  high: string;
  low: string;
  highProj: number;
  lowProj: number;
  winnerPlays: string;
};

export const season: {
  league: string;
  season: number;
  regularSeasonWeeks: number;
  playoffTeams: number;
  byes: number;
  teams: SeasonTeam[];
  quarterfinals: { week: number; note: string; byes: string[]; games: QuarterfinalGame[] };
} = raw;

export const byName = (name: string) => {
  const t = season.teams.find((x) => x.team === name);
  if (!t) throw new Error(`Unknown team ${name}`);
  return t;
};

const wins = (t: SeasonTeam) => Number(t.record.split("-")[0]);
const games = (t: SeasonTeam) => t.record.split("-").reduce((s, n) => s + Number(n), 0);

const pfs = season.teams.map((t) => t.pf);
const minPf = Math.min(...pfs);
const maxPf = Math.max(...pfs);

// Season rating, 0-100: 60% win percentage + 40% points scored (scaled from lowest to highest in the league).
export const rating = (t: SeasonTeam) =>
  Math.round(100 * (0.6 * (wins(t) / games(t)) + 0.4 * ((t.pf - minPf) / (maxPf - minPf))));

export const grade = (r: number) =>
  r >= 90 ? "A+" : r >= 80 ? "A" : r >= 70 ? "B+" : r >= 60 ? "B" : r >= 50 ? "C+" : r >= 40 ? "C" : r >= 30 ? "D" : "F";

export const byRating = [...season.teams].sort((a, b) => rating(b) - rating(a) || a.rank - b.rank);

const top = <K extends "pf" | "pa">(key: K, dir: 1 | -1) =>
  [...season.teams].sort((a, b) => dir * (b[key] - a[key]))[0];

export const mostPoints = top("pf", 1);
export const mostAgainst = top("pa", 1);
export const fewestAgainst = top("pa", -1);
export const pfRank = (t: SeasonTeam) => [...season.teams].sort((a, b) => b.pf - a.pf).indexOf(t) + 1;
export const streakLength = (t: SeasonTeam) => Number(t.streak.split("-")[1]);
export const hottest = [...season.teams]
  .filter((t) => t.streak.startsWith("W") && t.rank !== 1)
  .sort((a, b) => streakLength(b) - streakLength(a))[0];

export const fmt = (n: number) => n.toFixed(2);
export const ordinal = (n: number) => `${n}${["th", "st", "nd", "rd"][n % 10 > 3 || [11, 12, 13].includes(n % 100) ? 0 : n % 10]}`;
