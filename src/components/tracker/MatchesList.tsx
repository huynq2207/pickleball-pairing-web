import { useState } from 'react';
import type { TrackerMatch } from '../../types/tournament-tracker';

// Calculate estimated match time: starts at 8:00 AM, 20 min per match
const START_HOUR = 8;
const MATCH_DURATION_MIN = 20;

function getEstimatedTime(matchId: number): string {
  const minutesFromStart = (matchId - 1) * MATCH_DURATION_MIN;
  const hours = START_HOUR + Math.floor(minutesFromStart / 60);
  const minutes = minutesFromStart % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

interface MatchesListProps {
  matches: TrackerMatch[];
}

export function MatchesList({ matches }: MatchesListProps) {
  // Group by table (Bảng A, B, C)
  const matchesByGroup = matches.reduce((acc, match) => {
    const groupKey = match.group || 'Khác';
    if (!acc[groupKey]) acc[groupKey] = [];
    acc[groupKey].push(match);
    return acc;
  }, {} as Record<string, TrackerMatch[]>);

  // Sort groups: A, B, C...
  const groups = Object.keys(matchesByGroup).sort((a, b) => {
    const extractLetter = (s: string) => s.replace(/[^A-Z]/gi, '');
    return extractLetter(a).localeCompare(extractLetter(b));
  });

  const [activeGroup, setActiveGroup] = useState(groups[0] || '');

  if (matches.length === 0) {
    return <div className="no-data">Chưa có lịch thi đấu</div>;
  }

  const getMatchStatus = (match: TrackerMatch) => {
    if (match.score1 !== undefined && match.score2 !== undefined) {
      if (match.score1 > match.score2) return 'team1-win';
      if (match.score2 > match.score1) return 'team2-win';
      return 'draw';
    }
    return 'pending';
  };

  // Sort matches by ID (STT) within group
  const currentMatches = (matchesByGroup[activeGroup] || [])
    .sort((a, b) => a.id - b.id);

  return (
    <div className="matches-container">
      <nav className="round-tabs">
        {groups.map(group => (
          <button
            key={group}
            className={`round-tab ${activeGroup === group ? 'active' : ''}`}
            onClick={() => setActiveGroup(group)}
          >
            {group}
          </button>
        ))}
      </nav>

      <div className="matches-grid">
        {currentMatches.map(match => {
          const status = getMatchStatus(match);
          const estimatedTime = getEstimatedTime(match.id);

          return (
            <div key={match.id} className={`match-card ${status}`}>
              <div className="match-meta">
                <span className="match-time">⏰ &nbsp; {estimatedTime}</span>
                <span className="match-round">{match.round}</span>
                <span className="match-court">{match.court}</span>
              </div>

              <div className="match-teams">
                <div className={`team team1 ${status === 'team1-win' ? 'winner' : ''}`}>
                  <span className="team-code">{match.team1Id}</span>
                  <span className="team-name">{match.team1Name}</span>
                </div>

                <div className="match-score">
                  {match.score1 !== undefined && match.score2 !== undefined ? (
                    <>
                      <span className={status === 'team1-win' ? 'winner-score' : ''}>{match.score1}</span>
                      <span className="score-divider">-</span>
                      <span className={status === 'team2-win' ? 'winner-score' : ''}>{match.score2}</span>
                    </>
                  ) : (
                    <span className="vs">VS</span>
                  )}
                </div>

                <div className={`team team2 ${status === 'team2-win' ? 'winner' : ''}`}>
                  <span className="team-code">{match.team2Id}</span>
                  <span className="team-name">{match.team2Name}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
