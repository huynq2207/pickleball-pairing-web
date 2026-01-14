import { useState, useEffect, useCallback } from 'react';
import type { TournamentData, TournamentType } from '../../types/tournament-tracker';
import { fetchTournamentData } from '../../utils/tournament-data-parser';
import { StandingsTable } from './StandingsTable';
import { MatchesList } from './MatchesList';
import { ChatContainer, type Message } from '../chat/ChatContainer';
import { ChatToast } from '../chat/ChatToast';
import './TournamentTracker.css';

type TabType = 'standings' | 'matches' | 'chat';

// URL param helpers
function getUrlParam(key: string): string | null {
  const params = new URLSearchParams(window.location.search);
  return params.get(key);
}

function setUrlParam(key: string, value: string) {
  const url = new URL(window.location.href);
  url.searchParams.set(key, value);
  window.history.replaceState({}, '', url.toString());
}

interface TournamentTrackerProps {
  type: TournamentType;
}

export function TournamentTracker({ type }: TournamentTrackerProps) {
  const [data, setData] = useState<TournamentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>(() => {
    // Priority: URL param > localStorage > default
    const urlTab = getUrlParam('tab');
    if (urlTab === 'standings' || urlTab === 'matches' || urlTab === 'chat') {
      return urlTab;
    }
    const saved = localStorage.getItem('trackerActiveTab');
    if (saved === 'standings' || saved === 'matches' || saved === 'chat') {
      return saved;
    }
    return 'standings';
  });
  const [toastMessage, setToastMessage] = useState<Message | null>(null);
  const [isLiveView, setIsLiveView] = useState(() => getUrlParam('subtab') === 'live');

  // Sync URL when tab changes
  useEffect(() => {
    setUrlParam('tab', activeTab);
  }, [activeTab]);

  // Listen for subtab changes to detect live view
  useEffect(() => {
    const checkLiveView = () => {
      setIsLiveView(getUrlParam('subtab') === 'live');
    };
    const interval = setInterval(checkLiveView, 500);
    return () => clearInterval(interval);
  }, []);

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    localStorage.setItem('trackerActiveTab', tab);
    // Clear subtab when leaving matches tab (to show tracker-nav again)
    if (tab !== 'matches') {
      const url = new URL(window.location.href);
      url.searchParams.delete('subtab');
      window.history.replaceState({}, '', url.toString());
    }
  };

  const handleNewMessage = useCallback((message: Message) => {
    console.log('[TournamentTracker] New message received for toast:', message.nickname);
    setToastMessage(message);
  }, []);

  const handleToastClose = useCallback(() => {
    setToastMessage(null);
  }, []);

  const handleToastClick = useCallback(() => {
    setToastMessage(null);
    handleTabChange('chat');
  }, []);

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
      {/* Hide header in live view - LiveView has its own header */}
      {!isLiveView && (
        <header className="tracker-header">
          <h2 className="tournament-title">GIẢI TẤT NIÊN CLB PICKLEBALL ĐÔNG NGẠC 1</h2>
          <h2 className="tournament-title">2025</h2>
          {activeTab !== 'chat' && <h1>BẢNG {data.name}</h1>}
          {activeTab === 'standings' && (
            <div className="event-info">
              <div className="event-date">
                <span className="event-icon">📅</span>
                <span>18/01/2026 - Sân KuGay Pickleball</span>
              </div>
              <div className="event-location">
                <span className="event-icon">📍</span>
                <a href="https://maps.app.goo.gl/zFFrxSmATSFSCYJf6" target="_blank" rel="noopener noreferrer">
                  18 P. Nhật Tảo, Đông Ngạc, Tây Hồ, Hà Nội
                </a>
              </div>
              <div className="event-rules">
                <span className="event-icon">📜</span>
                <a href="https://docs.google.com/document/d/1FmmbanvOXlbblSZClByNo89va0ONXcMgEeGM4xFBz1k/edit?tab=t.0#heading=h.sp0ah31oom1c" target="_blank" rel="noopener noreferrer">
                  Điều lệ giải đấu
                </a>
              </div>
            </div>
          )}
          {activeTab !== 'chat' && (
            <div className="header-meta">
              <span className="last-updated">
                Dữ liệu cập nhật lần cuối: {data.lastUpdated.toLocaleTimeString('vi-VN')}
              </span>
              <button className="refresh-btn" onClick={loadData} disabled={loading}>
                {loading ? '⏳' : '🔄'}
              </button>
            </div>
          )}
        </header>
      )}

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

        {/* Always render ChatContainer to keep subscription active for toast notifications */}
        <section className={`chat-section-full ${activeTab !== 'chat' ? 'hidden' : ''}`}>
          <ChatContainer
            embedded
            isActive={activeTab === 'chat'}
            onNewMessage={handleNewMessage}
          />
        </section>
      </main>

      {/* Toast rendered outside hidden section so it's always visible */}
      <ChatToast
        message={toastMessage}
        onClose={handleToastClose}
        onClick={handleToastClick}
      />

      {!isLiveView && (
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
            <span className="bottom-nav-label">Chém gió</span>
          </button>
        </nav>
      )}
    </div>
  );
}
