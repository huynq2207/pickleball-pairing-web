import type { TrackerStanding } from '../../types/tournament-tracker';

interface StandingsTableProps {
  standings: Record<string, TrackerStanding[]>;
}

export function StandingsTable({ standings }: StandingsTableProps) {
  const groups = Object.keys(standings).sort();

  if (groups.length === 0) {
    return <div className="no-data">Chưa có dữ liệu xếp hạng</div>;
  }

  return (
    <div className="standings-container">
      {groups.map(group => (
        <div key={group} className="standings-group">
          <h3 className="group-title">Bảng {group}</h3>
          <div className="standings-table-wrapper">
            <table className="standings-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Đội</th>
                  <th>T</th>
                  <th>W</th>
                  <th>L</th>
                  <th>HS</th>
                  <th>Đ</th>
                </tr>
              </thead>
              <tbody>
                {standings[group].map((team, idx) => (
                  <tr key={team.teamId} className={`standing-row ${idx < 2 ? 'qualified' : ''}`}>
                    <td className="rank">{idx + 1}</td>
                    <td className="team-name">
                      <span className="team-code">{team.teamId}</span>
                      <span className="team-full-name">{team.teamName}</span>
                    </td>
                    <td>{team.played}</td>
                    <td className="won">{team.won}</td>
                    <td className="lost">{team.lost}</td>
                    <td className={team.scoreDiff > 0 ? 'positive' : team.scoreDiff < 0 ? 'negative' : ''}>
                      {team.scoreDiff > 0 ? '+' : ''}{team.scoreDiff}
                    </td>
                    <td className="points">{team.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
