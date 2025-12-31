import { PoolGroup, KnockoutRound, Match } from '../types';

interface BracketViewProps {
  tableName: string;
  poolGroups: PoolGroup[];
  knockoutRounds: KnockoutRound[];
}

export function BracketView({ tableName, poolGroups, knockoutRounds }: BracketViewProps) {
  const formatTeamName = (match: Match, isAC: boolean) => {
    const pair = isAC ? match.pairAC : match.pairBB;
    if (pair.player1.id === 'tbd') {
      return pair.player1.name; // TBD placeholder
    }
    return `${pair.player1.name} & ${pair.player2.name}`;
  };

  const renderPoolStage = () => (
    <div className="pool-stage print-section">
      <h2>VÒNG BẢNG</h2>
      <div className="pools-grid">
        {poolGroups.map(pool => (
          <div key={pool.id} className="pool-card">
            <h3>{pool.name}</h3>
            <div className="pool-teams">
              {pool.teams.map((team, idx) => (
                <div key={team.id} className="pool-team">
                  <span className="team-number">{idx + 1}.</span>
                  <span className="team-name">
                    {team.player1.name} & {team.player2.name}
                  </span>
                  <span className={`team-type type-${team.type.toLowerCase()}`}>
                    {team.type}
                  </span>
                </div>
              ))}
            </div>
            <div className="pool-info">
              <small>{pool.matches.length} trận</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderKnockoutStage = () => {
    const quarters = knockoutRounds.find(r => r.roundName === 'Tứ kết');
    const semis = knockoutRounds.find(r => r.roundName === 'Bán kết');
    const final = knockoutRounds.find(r => r.roundName === 'Chung kết');

    return (
      <div className="knockout-stage print-section">
        <h2>VÒNG LOẠI TRỰC TIẾP</h2>
        <div className="bracket-container">
          {/* Quarter-finals */}
          <div className="bracket-column quarters">
            <h3>Tứ kết</h3>
            {quarters?.matches.map((match, idx) => (
              <div key={match.id} className="bracket-match">
                <div className="match-label">Trận {idx + 1}</div>
                <div className="bracket-team team1">
                  {formatTeamName(match, true)}
                </div>
                <div className="bracket-team team2">
                  {formatTeamName(match, false)}
                </div>
              </div>
            ))}
          </div>

          {/* Semi-finals */}
          <div className="bracket-column semis">
            <h3>Bán kết</h3>
            {semis?.matches.map((match, idx) => (
              <div key={match.id} className="bracket-match">
                <div className="match-label">Trận {idx + 1}</div>
                <div className="bracket-team team1">
                  {formatTeamName(match, true)}
                </div>
                <div className="bracket-team team2">
                  {formatTeamName(match, false)}
                </div>
              </div>
            ))}
          </div>

          {/* Final */}
          <div className="bracket-column final">
            <h3>Chung kết</h3>
            {final?.matches.map((match) => (
              <div key={match.id} className="bracket-match final-match">
                <div className="match-label">CHUNG KẾT</div>
                <div className="bracket-team team1">
                  {formatTeamName(match, true)}
                </div>
                <div className="bracket-team team2">
                  {formatTeamName(match, false)}
                </div>
                <div className="champion-box">
                  <div className="trophy">🏆</div>
                  <div className="champion-label">VÔ ĐỊCH</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bracket-view">
      <div className="bracket-header print-header">
        <h1>🏓 GIẢI ĐẤU PICKLEBALL</h1>
        <h2>{tableName}</h2>
      </div>

      {renderPoolStage()}
      {renderKnockoutStage()}

      <div className="print-footer">
        <button className="btn btn-primary no-print" onClick={() => window.print()}>
          🖨️ In sơ đồ
        </button>
      </div>
    </div>
  );
}
