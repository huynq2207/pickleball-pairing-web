import { useState, useEffect } from 'react';
import type { TrackerMatch } from '../../types/tournament-tracker';
import { LiveView } from './LiveView';

// Get debug time from URL param or null
function getDebugTime(): { hours: number; mins: number } | null {
  const params = new URLSearchParams(window.location.search);
  const nowTime = params.get('nowTime');
  if (nowTime && /^\d{4}$/.test(nowTime)) {
    return {
      hours: parseInt(nowTime.slice(0, 2), 10),
      mins: parseInt(nowTime.slice(2, 4), 10),
    };
  }
  return null;
}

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

// Format team name: split by "&" into 3 lines (player1, &, player2)
function formatTeamName(name: string) {
  const parts = name.split('&').map(p => p.trim());
  if (parts.length === 2) {
    return (
      <>
        <span className="player-name">{parts[0]}</span>
        <span className="player-separator">&</span>
        <span className="player-name">{parts[1]}</span>
      </>
    );
  }
  return <span className="player-name">{name}</span>;
}

interface MatchesListProps {
  matches: TrackerMatch[];
}

const LIVE_TAB = '📺 Đang diễn ra';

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

  // Add "Trực tiếp" as special tab
  const allTabs = [...groups, LIVE_TAB];

  const [activeGroup, setActiveGroup] = useState(() => {
    // Check URL param for subtab (could be group name or 'live')
    const urlSubtab = getUrlParam('subtab');
    if (urlSubtab === 'live') return LIVE_TAB;
    if (urlSubtab && groups.includes(urlSubtab)) return urlSubtab;
    return groups[0] || LIVE_TAB;
  });

  const [currentTime, setCurrentTime] = useState(new Date());

  // Sync URL when subtab changes
  useEffect(() => {
    const subtabValue = activeGroup === LIVE_TAB ? 'live' : activeGroup;
    setUrlParam('subtab', subtabValue);
  }, [activeGroup]);

  // Update clock every second when live tab is active
  useEffect(() => {
    if (activeGroup !== LIVE_TAB) return;
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, [activeGroup]);

  const handleTabChange = (tab: string) => {
    setActiveGroup(tab);
  };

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

  const isLiveTab = activeGroup === LIVE_TAB;

  // Format clock display for live tab
  const debugTime = getDebugTime();
  const timeDisplay = debugTime
    ? `${debugTime.hours.toString().padStart(2, '0')}:${debugTime.mins.toString().padStart(2, '0')}:00`
    : currentTime.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <div className="matches-container">
      {isLiveTab ? (
        <nav className="round-tabs live-mode">
          <button
            className="round-tab back-btn"
            onClick={() => handleTabChange(groups[0] || 'Bảng A')}
          >
            ←
          </button>
          <span className="round-tab live active">📺 Đang diễn ra</span>
          <div className="live-toolbar">
            <div className="live-clock-inline">
              <span className="live-clock">{timeDisplay}</span>
              {debugTime && <span className="live-debug-badge">DEBUG</span>}
            </div>
            <div className="live-qr-inline">
              <img src="/qr.png" alt="QR Code" className="live-qr-code" />
              <span className="live-qr-hint">Quét QR</span>
            </div>
          </div>
        </nav>
      ) : (
        <nav className="round-tabs">
          {allTabs.map(tab => (
            <button
              key={tab}
              className={`round-tab ${activeGroup === tab ? 'active' : ''} ${tab === LIVE_TAB ? 'live' : ''}`}
              onClick={() => handleTabChange(tab)}
            >
              {tab}
            </button>
          ))}
        </nav>
      )}

      {isLiveTab ? (
        <LiveView />
      ) : (
        <div className="matches-grid">
          {currentMatches.map(match => {
            const status = getMatchStatus(match);

            return (
              <div key={match.id} className={`match-card ${status}`}>
                <div className="match-meta">
                  <span className="match-time">⏰ &nbsp; {match.scheduledTime}</span>
                  <span className="match-court">{match.court}</span>
                  <span className="match-round">{match.round}</span>
                </div>

                <div className="match-teams">
                  <div className={`team team1 ${status === 'team1-win' ? 'winner' : ''}`}>
                    <div className="team-name">{formatTeamName(match.team1Name)}</div>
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
                    <div className="team-name">{formatTeamName(match.team2Name)}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
