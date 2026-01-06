import { useState } from 'react';
import type { TrackerMatch } from '../../types/tournament-tracker';

interface MatchesListProps {
  matches: TrackerMatch[];
}

export function MatchesList({ matches }: MatchesListProps) {
  // Group by round
  const matchesByRound = matches.reduce((acc, match) => {
    if (!acc[match.round]) acc[match.round] = [];
    acc[match.round].push(match);
    return acc;
  }, {} as Record<string, TrackerMatch[]>);

  const rounds = Object.keys(matchesByRound).sort((a, b) => {
    const numA = parseInt(a.replace(/\D/g, ''));
    const numB = parseInt(b.replace(/\D/g, ''));
    return numA - numB;
  });

  const [activeRound, setActiveRound] = useState(rounds[0] || '');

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

  const currentMatches = matchesByRound[activeRound] || [];

  return (
    <div className="matches-container">
      <nav className="round-tabs">
        {rounds.map(round => (
          <button
            key={round}
            className={`round-tab ${activeRound === round ? 'active' : ''}`}
            onClick={() => setActiveRound(round)}
          >
            {round.replace('Vòng ', 'V')}
          </button>
        ))}
      </nav>

      <div className="matches-grid">
        {currentMatches.map(match => {
          const status = getMatchStatus(match);

          return (
            <div key={match.id} className={`match-card ${status}`}>
              <div className="match-meta">
                <span className="match-group">{match.group}</span>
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
