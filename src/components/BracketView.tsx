import type { PoolGroup, KnockoutRound } from '../types';

interface BracketViewProps {
  tableName: string;
  poolGroups: PoolGroup[];
  knockoutRounds: KnockoutRound[];
  onUpdatePoolMatch?: (poolId: string, matchId: string, winner: 'AC' | 'BB') => void;
}

export function BracketView({ tableName, poolGroups, knockoutRounds }: BracketViewProps) {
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

    // Tứ kết seeding: Nhất A vs Nhì D, Nhất B vs Nhì C, Nhất C vs Nhì B, Nhất D vs Nhì A
    const quarterSeeds = [
      { team1: 'Nhất Bảng A', team2: 'Nhì Bảng D' },
      { team1: 'Nhất Bảng B', team2: 'Nhì Bảng C' },
      { team1: 'Nhất Bảng C', team2: 'Nhì Bảng B' },
      { team1: 'Nhất Bảng D', team2: 'Nhì Bảng A' }
    ];

    return (
      <div className="knockout-stage print-section">
        <h2>VÒNG LOẠI TRỰC TIẾP</h2>
        <div className="bracket-container">
          {/* Quarter-finals */}
          <div className="bracket-column quarters">
            <h3>Tứ kết</h3>
            {quarters?.matches.map((match, idx) => (
              <div key={match.id} className="bracket-match knockout-match">
                <div className="match-label">Tứ kết {idx + 1}</div>

                <div className="knockout-team">
                  <div className="team-placeholder">{quarterSeeds[idx]?.team1}</div>
                </div>

                <div className="match-vs-knockout">vs</div>

                <div className="knockout-team">
                  <div className="team-placeholder">{quarterSeeds[idx]?.team2}</div>
                </div>

                <div className="match-result-box">
                  <strong>Kết quả:</strong>
                  <div className="result-line">_____________________________</div>
                </div>
              </div>
            ))}
          </div>

          {/* Semi-finals */}
          <div className="bracket-column semis">
            <h3>Bán kết</h3>
            {semis?.matches.map((match, idx) => (
              <div key={match.id} className="bracket-match knockout-match">
                <div className="match-label">Bán kết {idx + 1}</div>

                <div className="knockout-team">
                  <div className="team-placeholder">Thắng Tứ kết {idx * 2 + 1}</div>
                </div>

                <div className="match-vs-knockout">vs</div>

                <div className="knockout-team">
                  <div className="team-placeholder">Thắng Tứ kết {idx * 2 + 2}</div>
                </div>

                <div className="match-result-box">
                  <strong>Kết quả:</strong>
                  <div className="result-line">_____________________________</div>
                </div>
              </div>
            ))}
          </div>

          {/* Final */}
          <div className="bracket-column final">
            <h3>Chung kết</h3>
            {final?.matches.map((match) => (
              <div key={match.id} className="bracket-match knockout-match final-match">
                <div className="match-label">CHUNG KẾT</div>

                <div className="knockout-team">
                  <div className="team-placeholder">Thắng Bán kết 1</div>
                </div>

                <div className="match-vs-knockout">vs</div>

                <div className="knockout-team">
                  <div className="team-placeholder">Thắng Bán kết 2</div>
                </div>

                <div className="champion-box">
                  <div className="trophy">🏆</div>
                  <div className="champion-label">VÔ ĐỊCH</div>
                  <div className="print-line">_____________________________</div>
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
