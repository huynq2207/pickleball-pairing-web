import { useState, useEffect, useCallback } from 'react';
import type { TournamentData, TournamentType } from '../../types/tournament-tracker';
import { fetchTournamentData } from '../../utils/tournament-data-parser';
import { StandingsTable } from './StandingsTable';
import { MatchesList } from './MatchesList';
import { ChatContainer } from '../chat/ChatContainer';
import './TournamentTracker.css';

type TabType = 'standings' | 'matches' | 'chat';

interface TournamentTrackerProps {
  type: TournamentType;
}

export function TournamentTracker({ type }: TournamentTrackerProps) {
  const [data, setData] = useState<TournamentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>(() => {
    const saved = localStorage.getItem('trackerActiveTab');
    return (saved as TabType) || 'standings';
  });

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    localStorage.setItem('trackerActiveTab', tab);
  };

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
        {activeTab === 'standings' && (
          <section className="standings-section">
            <StandingsTable standings={data.standings} />
          </section>
        )}

        {activeTab === 'matches' && (
          <section className="matches-section">
            <MatchesList matches={data.matches} />
          </section>
        )}

        {activeTab === 'chat' && (
          <section className="chat-section-full">
            <ChatContainer embedded />
          </section>
        )}
      </main>

      <nav className="bottom-nav">
        <button
          className={`bottom-nav-item ${activeTab === 'standings' ? 'active' : ''}`}
          onClick={() => handleTabChange('standings')}
        >
          <span className="bottom-nav-icon">🏆</span>
          <span className="bottom-nav-label">Bảng xếp hạng</span>
        </button>
        <button
          className={`bottom-nav-item ${activeTab === 'matches' ? 'active' : ''}`}
          onClick={() => handleTabChange('matches')}
        >
          <span className="bottom-nav-icon">📋</span>
          <span className="bottom-nav-label">Lịch & kết quả</span>
        </button>
        <button
          className={`bottom-nav-item ${activeTab === 'chat' ? 'active' : ''}`}
          onClick={() => handleTabChange('chat')}
        >
          <span className="bottom-nav-icon">💬</span>
          <span className="bottom-nav-label">Thảo luận</span>
        </button>
      </nav>
    </div>
  );
}
