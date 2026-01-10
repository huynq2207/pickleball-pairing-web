import { useState } from 'react';
import { TournamentTracker } from '../components/tracker/TournamentTracker';
import type { TournamentType } from '../types/tournament-tracker';

export function TrackerPage() {
  const [activeType, setActiveType] = useState<TournamentType>(() => {
    const saved = localStorage.getItem('trackerTournamentType');
    return (saved === 'VUI_KHOE' || saved === 'SONG_KHOE') ? saved : 'SONG_KHOE';
  });

  const handleTypeChange = (type: TournamentType) => {
    setActiveType(type);
    localStorage.setItem('trackerTournamentType', type);
  };

  return (
    <div className="tracker-page">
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
        {/*<Link to="/admin" className="nav-link admin">*/}
        {/*  Quản lý*/}
        {/*</Link>*/}
      </nav>
      <TournamentTracker type={activeType} />
    </div>
  );
}
