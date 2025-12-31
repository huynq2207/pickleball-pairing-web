export type Group = 'A' | 'B' | 'C' | 'D';
export type PairingFormat = '3-group' | '4-group';
export type PoolCount = 3 | 4;

export interface Member {
  id: string;
  name: string;
  group: Group;
  tableId: string; // 'VUI_KHOE' or 'SONG_KHOE'
}

export interface Pair {
  id: string;
  player1: Member;
  player2: Member;
  type: 'AC' | 'BB' | 'BD'; // A-C pair, B-B pair, or B-D pair
}

export interface Match {
  id: string;
  matchNumber: number;
  pairAC: Pair;
  pairBB: Pair;
  startTime: number; // minutes from start
  endTime: number;
  winner?: 'AC' | 'BB'; // for knockout stage
}

export interface PoolGroup {
  id: string;
  name: string; // "Bảng A", "Bảng B", etc.
  teams: Pair[]; // Teams in this pool
  matches: Match[];
  standings?: Standing[];
}

export interface Standing {
  team: Pair;
  played: number;
  won: number;
  lost: number;
  points: number; // 3 for win, 0 for loss
  rank: number;
}

export interface KnockoutRound {
  roundName: string; // "Tứ kết", "Bán kết", "Chung kết"
  matches: Match[];
}

export interface Table {
  id: string;
  name: string;
  members: Member[];
  poolGroups: PoolGroup[]; // Vòng bảng
  knockoutRounds: KnockoutRound[]; // Vòng knockout
  pairingFormat: PairingFormat; // Format ghép đôi
  poolCount: PoolCount; // Number of pools (3 or 4)
}

export interface TournamentConfig {
  matchDuration: number; // minutes per match
  totalTime: number; // total available time in minutes
  minMatchesPerPerson: number;
  maxMatchesPerPerson: number;
}
