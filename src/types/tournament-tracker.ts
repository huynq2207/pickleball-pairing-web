// Tournament tracking types for viewing match results and standings

export interface TrackerTeam {
  id: string;      // e.g., "S1", "V1"
  name: string;    // e.g., "LÊ ĐÔNG & A MẠNH"
  group: string;   // e.g., "A", "B", "C"
}

export interface TrackerStanding {
  teamId: string;
  teamName: string;
  group: string;
  played: number;
  won: number;
  lost: number;
  scoreDiff: number;  // Hiệu số
  points: number;
  rank?: number;
}

export interface TrackerMatch {
  id: number;           // STT
  round: string;        // e.g., "Vòng 1"
  category: string;     // e.g., "SỐNG KHOẺ"
  group: string;        // e.g., "Bảng A"
  court: string;        // e.g., "Sân 1"
  scheduledTime: string; // e.g., "08:00" - from Google Sheet
  team1Id: string;
  team2Id: string;
  team1Name: string;
  team2Name: string;
  score1?: number;
  score2?: number;
  result?: string;      // "Đội 1 thắng", "Đội 2 thắng"
}

export interface TournamentData {
  name: string;
  teams: TrackerTeam[];
  standings: Record<string, TrackerStanding[]>;  // Grouped by pool
  matches: TrackerMatch[];
  lastUpdated: Date;
}

export type TournamentType = 'SONG_KHOE' | 'VUI_KHOE';

export const TOURNAMENT_SHEETS: Record<TournamentType, { name: string; gid: string }> = {
  SONG_KHOE: {
    name: 'SỐNG KHOẺ',
    gid: '1251213653'
  },
  VUI_KHOE: {
    name: 'VUI KHOẺ',
    gid: '1414684376'
  }
};

export const SPREADSHEET_ID = '1dzWwVJu2XW3djGDb1O4ZeeA1skj3MBJLobDEk2fkT0g';
