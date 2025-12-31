import { useState } from 'react';
import type { PoolGroup, Match } from '../types';

interface PoolStageViewProps {
  poolGroups: PoolGroup[];
  onUpdateMatch: (poolId: string, matchId: string, winner: 'AC' | 'BB') => void;
}

export function PoolStageView({ poolGroups, onUpdateMatch }: PoolStageViewProps) {
  const [selectedPool, setSelectedPool] = useState<string | null>(null);

  const getTeamName = (match: Match, isAC: boolean) => {
    const pair = isAC ? match.pairAC : match.pairBB;
    return `${pair.player1.name} & ${pair.player2.name}`;
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="pool-stage-view">
      <div className="pool-stage-header">
        <h2>VÒNG BẢNG - KẾT QUẢ THI ĐẤU</h2>
        <button className="btn btn-primary no-print" onClick={handlePrint}>
          🖨️ In bảng vòng bảng
        </button>
      </div>

      <div className="pools-results-grid">
        {poolGroups.map(pool => (
          <div key={pool.id} className="pool-result-card">
            <div className="pool-result-header">
              <h3>{pool.name}</h3>
              <button
                className="btn btn-sm btn-secondary no-print"
                onClick={() => setSelectedPool(selectedPool === pool.id ? null : pool.id)}
              >
                {selectedPool === pool.id ? '▲ Thu gọn' : '▼ Chi tiết'}
              </button>
            </div>

            {/* Team List */}
            <div className="pool-teams-list">
              <h4>Danh sách đội:</h4>
              {pool.teams.map((team, idx) => (
                <div key={team.id} className={`pool-team-item team-${team.type.toLowerCase()}`}>
                  <span className="team-rank">{idx + 1}.</span>
                  <span className="team-players">
                    {team.player1.name} & {team.player2.name}
                  </span>
                  <span className={`team-badge badge-${team.type.toLowerCase()}`}>
                    {team.type}
                  </span>
                </div>
              ))}
            </div>

            {/* Match Results */}
            {selectedPool === pool.id && (
              <div className="pool-matches-detail">
                <h4>Lịch thi đấu ({pool.matches.length} trận):</h4>
                <div className="matches-list">
                  {pool.matches.map(match => (
                    <div key={match.id} className="match-item">
                      <div className="match-header">
                        <span className="match-number">Trận {match.matchNumber}</span>
                        <span className="match-time">
                          {Math.floor(match.startTime / 60)}:{(match.startTime % 60).toString().padStart(2, '0')} -
                          {Math.floor(match.endTime / 60)}:{(match.endTime % 60).toString().padStart(2, '0')}
                        </span>
                      </div>

                      <div className="match-teams">
                        <div className={`match-team ${match.winner === 'AC' ? 'winner' : ''}`}>
                          {getTeamName(match, true)}
                        </div>
                        <div className="match-vs">vs</div>
                        <div className={`match-team ${match.winner === 'BB' ? 'winner' : ''}`}>
                          {getTeamName(match, false)}
                        </div>
                      </div>

                      <div className="match-result no-print">
                        <button
                          className={`btn-result ${match.winner === 'AC' ? 'active' : ''}`}
                          onClick={() => onUpdateMatch(pool.id, match.id, 'AC')}
                        >
                          Đội AC thắng
                        </button>
                        <button
                          className={`btn-result ${match.winner === 'BB' ? 'active' : ''}`}
                          onClick={() => onUpdateMatch(pool.id, match.id, 'BB')}
                        >
                          Đội BB thắng
                        </button>
                      </div>

                      {match.winner && (
                        <div className="match-winner-display">
                          ✅ Thắng: <strong>{match.winner === 'AC' ? getTeamName(match, true) : getTeamName(match, false)}</strong>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Printable Match Sheet */}
            <div className="print-only pool-match-sheet">
              <h4>Bảng ghi kết quả:</h4>
              <table className="match-sheet-table">
                <thead>
                  <tr>
                    <th>Trận</th>
                    <th>Thời gian</th>
                    <th>Đội 1</th>
                    <th>Đội 2</th>
                    <th>Kết quả</th>
                  </tr>
                </thead>
                <tbody>
                  {pool.matches.map(match => (
                    <tr key={match.id}>
                      <td>{match.matchNumber}</td>
                      <td>
                        {Math.floor(match.startTime / 60)}:{(match.startTime % 60).toString().padStart(2, '0')} -
                        {Math.floor(match.endTime / 60)}:{(match.endTime % 60).toString().padStart(2, '0')}
                      </td>
                      <td>{getTeamName(match, true)}</td>
                      <td>{getTeamName(match, false)}</td>
                      <td className="result-cell">____________</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      {/* Summary Standings - Printable */}
      <div className="print-only pool-standings-summary">
        <h3>BẢNG XẾP HẠNG - TOP 2 MỖI BẢNG</h3>
        <div className="standings-grid">
          {poolGroups.map(pool => (
            <div key={pool.id} className="standing-card">
              <h4>{pool.name}</h4>
              <ol>
                <li>Nhất {pool.name}: ___________________________</li>
                <li>Nhì {pool.name}: ___________________________</li>
              </ol>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
