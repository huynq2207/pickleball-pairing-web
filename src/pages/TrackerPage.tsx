import { useState, useEffect } from 'react';
import { TournamentTracker } from '../components/tracker/TournamentTracker';
import type { TournamentType } from '../types/tournament-tracker';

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

export function TrackerPage() {
  const [activeType, setActiveType] = useState<TournamentType>(() => {
    // Priority: URL param > localStorage > default
    const urlType = getUrlParam('type');
    if (urlType === 'VUI_KHOE' || urlType === 'SONG_KHOE') {
      return urlType;
    }
    const saved = localStorage.getItem('trackerTournamentType');
    return (saved === 'VUI_KHOE' || saved === 'SONG_KHOE') ? saved : 'SONG_KHOE';
  });

  // Check if live view is active (hide tracker-nav when in live mode)
  const [isLiveView, setIsLiveView] = useState(() => getUrlParam('subtab') === 'live');

  // Listen for URL changes to detect live view toggle
  useEffect(() => {
    const checkLiveView = () => {
      setIsLiveView(getUrlParam('subtab') === 'live');
    };

    // Check on popstate (back/forward navigation)
    window.addEventListener('popstate', checkLiveView);

    // Also use MutationObserver to detect URL changes via replaceState
    const observer = new MutationObserver(checkLiveView);
    observer.observe(document, { subtree: true, childList: true });

    // Periodic check as fallback
    const interval = setInterval(checkLiveView, 500);

    return () => {
      window.removeEventListener('popstate', checkLiveView);
      observer.disconnect();
      clearInterval(interval);
    };
  }, []);

  // Sync URL when type changes
  useEffect(() => {
    setUrlParam('type', activeType);
  }, [activeType]);

  const handleTypeChange = (type: TournamentType) => {
    setActiveType(type);
    localStorage.setItem('trackerTournamentType', type);
  };

  return (
    <div className="tracker-page">
      {!isLiveView && (
        <nav className="tracker-nav">
          <button
            className={`nav-link ${activeType === 'SONG_KHOE' ? 'active' : ''}`}
            onClick={() => handleTypeChange('SONG_KHOE')}
          >
            SỐNG KHOẺ
          </button>
          <button
            className={`nav-link ${activeType === 'VUI_KHOE' ? 'active' : ''}`}
            onClick={() => handleTypeChange('VUI_KHOE')}
          >
            VUI KHOẺ
          </button>
        </nav>
      )}
      <TournamentTracker type={activeType} />
    </div>
  );
}
