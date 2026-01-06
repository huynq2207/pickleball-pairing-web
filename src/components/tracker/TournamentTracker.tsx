import { useState, useEffect, useCallback } from 'react';
import type { TournamentData, TournamentType } from '../../types/tournament-tracker';
import { fetchTournamentData } from '../../utils/tournament-data-parser';
import { StandingsTable } from './StandingsTable';
import { MatchesList } from './MatchesList';
import { ChatContainer } from '../chat/ChatContainer';
import './TournamentTracker.css';

interface TournamentTrackerProps {
  type: TournamentType;
}

export function TournamentTracker({ type }: TournamentTrackerProps) {
  const [data, setData] = useState<TournamentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const tournamentData = await fetchTournamentData(type);
      setData(tournamentData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  }, [type]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, [loadData]);

  if (loading && !data) {
    return (
      <div className="tracker-loading">
        <div className="spinner"></div>
        <p>Đang tải dữ liệu...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tracker-error">
        <p>❌ {error}</p>
        <button onClick={loadData}>Thử lại</button>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="tournament-tracker">
      <header className="tracker-header">
        <h2 className="tournament-title">Giải tất niên cuối năm CLB Đông Ngạc 1</h2>
        <h1>{data.name}</h1>
        <div className="header-meta">
          <span className="team-count">{Object.values(data.standings).flat().length} đội</span>
          <span className="last-updated">
            Cập nhật: {data.lastUpdated.toLocaleTimeString('vi-VN')}
          </span>
          <button className="refresh-btn" onClick={loadData} disabled={loading}>
            {loading ? '⏳' : '🔄'}
          </button>
        </div>
      </header>

      <main className="tracker-content">
        <section className="standings-section">
          <h2 className="section-title">Bảng xếp hạng</h2>
          <StandingsTable standings={data.standings} />
        </section>

        <div className="matches-chat-row">
          <section className="matches-section">
            <h2 className="section-title">Lịch thi đấu</h2>
            <MatchesList matches={data.matches} />
          </section>

          <aside className="chat-section">
            <ChatContainer embedded />
          </aside>
        </div>
      </main>

      <footer className="tracker-footer">
        <p>Dữ liệu tự động cập nhật mỗi 30 giây</p>
      </footer>
    </div>
  );
}
