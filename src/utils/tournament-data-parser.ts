import type { TournamentData, TrackerTeam, TrackerStanding, TrackerMatch, TournamentType } from '../types/tournament-tracker';
import { TOURNAMENT_SHEETS, SPREADSHEET_ID } from '../types/tournament-tracker';

// Fetch CSV from Google Sheets
async function fetchSheetCsv(gid: string): Promise<string> {
  const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/export?format=csv&gid=${gid}`;
  const response = await fetch(url, { redirect: 'follow' });

  if (!response.ok) {
    throw new Error(`Failed to fetch data: ${response.status}`);
  }

  return response.text();
}

// Parse CSV line handling quoted fields
function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());

  return result;
}

// Parse teams from CSV
function parseTeams(lines: string[][], prefix: string): TrackerTeam[] {
  const teams: TrackerTeam[] = [];

  for (const cols of lines) {
    // Format: STT, Name, Code, Group
    if (cols.length >= 4 && cols[2]?.startsWith(prefix)) {
      teams.push({
        id: cols[2],
        name: cols[1],
        group: cols[3]
      });
    }
  }

  return teams;
}

// Parse standings from CSV
function parseStandings(lines: string[][]): Record<string, TrackerStanding[]> {
  const standings: Record<string, TrackerStanding[]> = {};
  let currentGroup = '';

  for (const cols of lines) {
    // Detect group header
    if (cols[0]?.includes('BẢNG A')) currentGroup = 'A';
    else if (cols[0]?.includes('BẢNG B')) currentGroup = 'B';
    else if (cols[0]?.includes('BẢNG C')) currentGroup = 'C';

    // Parse standing row: Mã Đội, Tên Đội, Trận, Thắng, Thua, Hiệu Số, Điểm
    if (currentGroup && cols[0]?.match(/^[SV]\d+$/)) {
      if (!standings[currentGroup]) standings[currentGroup] = [];

      standings[currentGroup].push({
        teamId: cols[0],
        teamName: cols[1] || '',
        group: currentGroup,
        played: parseInt(cols[2]) || 0,
        won: parseInt(cols[3]) || 0,
        lost: parseInt(cols[4]) || 0,
        scoreDiff: parseInt(cols[5]) || 0,
        points: parseInt(cols[6]) || 0,
        rank: cols[7] ? parseInt(cols[7]) : undefined
      });
    }
  }

  // Sort by points, then score diff
  for (const group of Object.keys(standings)) {
    standings[group].sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      return b.scoreDiff - a.scoreDiff;
    });
  }

  return standings;
}

// Parse matches from CSV
function parseMatches(lines: string[][]): TrackerMatch[] {
  const matches: TrackerMatch[] = [];

  for (const cols of lines) {
    // Format: STT, Round (Vòng/Block/etc), Hạng mục, Bảng, Sân, Đội1 Mã, VS, Đội2 Mã, Tên1, Tên2, Điểm1, Điểm2, KQ
    const stt = parseInt(cols[0]);
    // Accept any round format: Vòng 1, Block 1, etc. (column must have text and team code must match pattern)
    const hasRoundName = cols[1]?.trim().length > 0;
    const hasValidTeamCode = cols[5]?.match(/^[SV]\d+$/);
    if (!isNaN(stt) && hasRoundName && hasValidTeamCode) {
      matches.push({
        id: stt,
        round: cols[1],
        category: cols[2] || '',
        group: cols[3] || '',
        court: cols[4] || '',
        team1Id: cols[5],
        team2Id: cols[7],
        team1Name: cols[8] || '',
        team2Name: cols[9] || '',
        score1: cols[10] ? parseInt(cols[10]) : undefined,
        score2: cols[11] ? parseInt(cols[11]) : undefined,
        result: cols[12] || undefined
      });
    }
  }

  return matches;
}

// Main function to fetch and parse tournament data
export async function fetchTournamentData(type: TournamentType): Promise<TournamentData> {
  const sheet = TOURNAMENT_SHEETS[type];
  const csv = await fetchSheetCsv(sheet.gid);
  const lines = csv.split('\n').map(parseCsvLine);

  const prefix = type === 'SONG_KHOE' ? 'S' : 'V';

  return {
    name: sheet.name,
    teams: parseTeams(lines, prefix),
    standings: parseStandings(lines),
    matches: parseMatches(lines),
    lastUpdated: new Date()
  };
}
