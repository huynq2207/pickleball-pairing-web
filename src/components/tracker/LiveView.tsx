import { useState, useEffect, useCallback } from 'react';
import type { TournamentData, TrackerMatch } from '../../types/tournament-tracker';
import { fetchTournamentData } from '../../utils/tournament-data-parser';
import './TournamentTracker.css';

// Event date: January 18, 2026 at 8:00 AM (Vietnam timezone)
const EVENT_DATE = new Date('2026-01-18T08:00:00+07:00');

// Parse time string "HH:MM" to minutes since midnight
function parseTimeToMinutes(timeStr: string): number {
  const match = timeStr.match(/(\d{1,2}):(\d{2})/);
  if (!match) return 0;
  return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
}

// Check if nowTime param exists in URL
function hasNowTimeParam(): boolean {
  const params = new URLSearchParams(window.location.search);
  return params.has('nowTime');
}

// Check if we're within 30 minutes of event start (auto-switch threshold)
const AUTO_SWITCH_MINUTES = 30;

function isWithinAutoSwitchThreshold(now: Date): boolean {
  const diff = EVENT_DATE.getTime() - now.getTime();
  const minutesRemaining = diff / (1000 * 60);
  return minutesRemaining <= AUTO_SWITCH_MINUTES;
}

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

// Calculate countdown to event date
function calculateCountdown(now: Date): { days: number; hours: number; minutes: number; seconds: number } | null {
  const diff = EVENT_DATE.getTime() - now.getTime();
  if (diff <= 0) return null;

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return { days, hours, minutes, seconds };
}

// Countdown display component
function CountdownView() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const countdown = calculateCountdown(now);

  if (!countdown) {
    return (
      <div className="countdown-view">
        <div className="countdown-message">Su kien da bat dau!</div>
      </div>
    );
  }

  return (
    <div className="countdown-view">
      <div className="countdown-header">
        <h2 className="countdown-title">GIẢI TẤT NIÊN CLB PICKLEBALL TDP ĐÔNG NGẠC 1</h2>
        <h3 className="countdown-subtitle">CHÀO 2026</h3>
      </div>

      <div className="countdown-body">
        <p className="countdown-label">SỰ KIỆN DIỄN RA SAU</p>
        <div className="countdown-timer">
          <div className="countdown-unit">
            <span className="countdown-value">{countdown.days.toString().padStart(2, '0')}</span>
            <span className="countdown-unit-label">NGÀY</span>
          </div>
          <span className="countdown-separator">:</span>
          <div className="countdown-unit">
            <span className="countdown-value">{countdown.hours.toString().padStart(2, '0')}</span>
            <span className="countdown-unit-label">GIỜ</span>
          </div>
          <span className="countdown-separator">:</span>
          <div className="countdown-unit">
            <span className="countdown-value">{countdown.minutes.toString().padStart(2, '0')}</span>
            <span className="countdown-unit-label">PHÚT</span>
          </div>
          <span className="countdown-separator">:</span>
          <div className="countdown-unit">
            <span className="countdown-value">{countdown.seconds.toString().padStart(2, '0')}</span>
            <span className="countdown-unit-label">GIÂY</span>
          </div>
        </div>

        <div className="countdown-event-info">
          <div className="countdown-date">
            <span className="countdown-icon">📅</span>
            <span>18/01/2026 - 8:00</span>
          </div>
          <div className="countdown-location">
            <span className="countdown-icon">📍</span>
            <a href="https://maps.app.goo.gl/zFFrxSmATSFSCYJf6" target="_blank" rel="noopener noreferrer">
              San KuGay Pickleball - 18 P. Nhat Tao, Dong Ngac, Tay Ho, Ha Noi
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

// Format team name: split by "&" into lines
function formatTeamName(name: string) {
  const parts = name.split('&').map(p => p.trim());
  if (parts.length === 2) {
    return (
      <>
        <span className="live-player">{parts[0]}</span>
        <span className="live-separator">&</span>
        <span className="live-player">{parts[1]}</span>
      </>
    );
  }
  return <span className="live-player">{name}</span>;
}

// Categorize matches for a tournament
function categorizeMatches(
  matches: TrackerMatch[],
  currentMinutes: number,
  _matchDuration: number
) {
  const result = {
    playing: [] as TrackerMatch[],
    upcoming: [] as TrackerMatch[],
  };

  // Separate matches into started (no score) and upcoming
  const startedNoScore: TrackerMatch[] = [];

  for (const match of matches) {
    const matchTime = parseTimeToMinutes(match.scheduledTime);
    const hasScore = match.score1 !== undefined && match.score2 !== undefined;

    if (hasScore) {
      // Already finished, skip
      continue;
    } else if (currentMinutes >= matchTime) {
      // Started but no score yet
      startedNoScore.push(match);
    } else {
      // Future match
      result.upcoming.push(match);
    }
  }

  // Find the latest time slot among started matches (closest to current time)
  if (startedNoScore.length > 0) {
    const latestStartedTime = Math.max(
      ...startedNoScore.map(m => parseTimeToMinutes(m.scheduledTime))
    );

    // Only show matches at the latest time slot as "playing"
    result.playing = startedNoScore.filter(
      m => parseTimeToMinutes(m.scheduledTime) === latestStartedTime
    );
  }

  // Sort by scheduled time
  result.playing.sort((a, b) => parseTimeToMinutes(a.scheduledTime) - parseTimeToMinutes(b.scheduledTime));
  result.upcoming.sort((a, b) => parseTimeToMinutes(a.scheduledTime) - parseTimeToMinutes(b.scheduledTime));

  // Limit: max 4 playing (4 courts), max 8 upcoming
  result.playing = result.playing.slice(0, 4);
  result.upcoming = result.upcoming.slice(0, 8);

  return result;
}

// Single tournament column component
function TournamentColumn({
  name,
  playing,
  upcoming,
}: {
  name: string;
  playing: TrackerMatch[];
  upcoming: TrackerMatch[];
}) {
  return (
    <div className="live-column">
      <h2 className="live-column-title">{name}</h2>

      {/* Playing matches */}
      <section className="live-section">
        <h3 className="live-section-title">
          <span className="live-icon playing">●</span>
          Đang thi đấu ({playing.length})
        </h3>
        <div className="live-matches-grid playing">
          {playing.length === 0 ? (
            <div className="live-empty">Không có trận đang diễn ra</div>
          ) : (
            playing.map(match => (
              <div key={`${name}-${match.id}`} className="live-match-card playing">
                <div className="live-match-header">
                  <span className="live-time">{match.scheduledTime}</span>
                  <span className="live-court">{match.court}</span>
                  <span className="live-round">{match.round}</span>
                </div>
                <div className="live-match-body">
                  <div className="live-team team1">
                    <div className="live-team-name">{formatTeamName(match.team1Name)}</div>
                  </div>
                  <div className="live-vs">VS</div>
                  <div className="live-team team2">
                    <div className="live-team-name">{formatTeamName(match.team2Name)}</div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Upcoming matches */}
      <section className="live-section">
        <h3 className="live-section-title">
          <span className="live-icon upcoming">◔</span>
          Sắp diễn ra ({upcoming.length})
        </h3>
        <div className="live-matches-grid upcoming">
          {upcoming.length === 0 ? (
            <div className="live-empty">Không có trận sắp diễn ra</div>
          ) : (
            upcoming.map(match => (
              <div key={`${name}-${match.id}`} className="live-match-card upcoming">
                <div className="live-match-header">
                  <span className="live-time">{match.scheduledTime}</span>
                  <span className="live-court">{match.court}</span>
                  <span className="live-round">{match.round}</span>
                </div>
                <div className="live-match-body">
                  <div className="live-team team1">
                    <div className="live-team-name">{formatTeamName(match.team1Name)}</div>
                  </div>
                  <div className="live-vs">VS</div>
                  <div className="live-team team2">
                    <div className="live-team-name">{formatTeamName(match.team2Name)}</div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export function LiveView() {
  const [songKhoeData, setSongKhoeData] = useState<TournamentData | null>(null);
  const [vuiKhoeData, setVuiKhoeData] = useState<TournamentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Show live matches if: nowTime param exists OR within 30 minutes of event
  const isEventMode = hasNowTimeParam() || isWithinAutoSwitchThreshold(currentTime);

  // Load both tournaments
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [songKhoe, vuiKhoe] = await Promise.all([
        fetchTournamentData('SONG_KHOE'),
        fetchTournamentData('VUI_KHOE'),
      ]);
      setSongKhoeData(songKhoe);
      setVuiKhoeData(vuiKhoe);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Auto-refresh data every 30 seconds
  useEffect(() => {
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, [loadData]);

  // Update clock every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Calculate current minutes (for match categorization)
  const debugTime = getDebugTime();
  const currentMinutes = debugTime
    ? debugTime.hours * 60 + debugTime.mins
    : currentTime.getHours() * 60 + currentTime.getMinutes();

  const matchDuration = 25; // ~25 mins per match

  // Categorize matches for each tournament
  const songKhoeMatches = songKhoeData
    ? categorizeMatches(songKhoeData.matches, currentMinutes, matchDuration)
    : { playing: [], upcoming: [] };

  const vuiKhoeMatches = vuiKhoeData
    ? categorizeMatches(vuiKhoeData.matches, currentMinutes, matchDuration)
    : { playing: [], upcoming: [] };

  // If no nowTime param, show countdown instead of live matches
  if (!isEventMode) {
    return <CountdownView />;
  }

  if (loading && !songKhoeData && !vuiKhoeData) {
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

  return (
    <div className="live-view">
      {/* Two columns layout */}
      <div className="live-columns">
        <TournamentColumn
          name="SỐNG KHOẺ"
          playing={songKhoeMatches.playing}
          upcoming={songKhoeMatches.upcoming}
        />
        <TournamentColumn
          name="VUI KHOẺ"
          playing={vuiKhoeMatches.playing}
          upcoming={vuiKhoeMatches.upcoming}
        />
      </div>
    </div>
  );
}
