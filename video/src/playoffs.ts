// Playoff data. Edit ../../data/playoffs-2026.json, not this file.
import raw from "../../data/playoffs-2026.json";

export type Starter = { pos: string; player: string; team: string; proj: number; status?: string };
export type SemiSide = { team: string; seed: number; proj: number; winPct: number; lineup: Starter[] };
export type SemiGame = { top: SemiSide; bottom: SemiSide };
export type QFResult = { winner: string; winnerScore: number; loser: string; loserScore: number };

export const playoffs: {
  league: string;
  season: number;
  quarterfinals: { week: number; games: QFResult[] };
  semifinals: { week: number; note: string; games: SemiGame[] };
  final: { week: number };
} = raw;

// Which side has the higher projection at each lineup slot.
export const edges = (g: SemiGame) => {
  let top = 0;
  let bottom = 0;
  g.top.lineup.forEach((s, i) => {
    const o = g.bottom.lineup[i].proj;
    if (s.proj > o) top++;
    else if (o > s.proj) bottom++;
  });
  return { top, bottom };
};
