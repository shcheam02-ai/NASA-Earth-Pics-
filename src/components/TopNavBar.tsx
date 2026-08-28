import React, { useState, useEffect } from 'react';
import { CommentCount } from 'disqus-react';
import { ViewTab } from '../types';
import { soundFx } from '../utils/audio';
import { checkNasaApiStatus, NasaStatus } from '../utils/nasaClient';

interface TopNavBarProps {
  activeTab: ViewTab;
  onTabChange: (tab: ViewTab) => void;
  onSearch: (query: string) => void;
  isAudioMuted: boolean;
  onToggleAudio: () => void;
  onInitiateDiagnostics: () => void;
  onOpenDiscussions?: () => void;
}

export const TopNavBar: React.FC<TopNavBarProps> = ({
  activeTab,
  onTabChange,
  onSearch,
  isAudioMuted,
  onToggleAudio,
  onInitiateDiagnostics,
  onOpenDiscussions,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [nasaStatus, setNasaStatus] = useState<NasaStatus | null>(null);
  const [showNasaModal, setShowNasaModal] = useState(false);

  useEffect(() => {
    checkNasaApiStatus().then(status => setNasaStatus(status));
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    soundFx.playClick();
    onSearch(searchQuery.trim());
  };


  return (
    <header
      id="top-navbar"
      className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 md:px-6 h-16 bg-[#0b0e14]/85 backdrop-blur-xl border-b border-[#00f0ff]/30 shadow-[0_0_15px_rgba(0,240,255,0.15)] select-none"
    >
      {/* Brand / Logo */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => {
            soundFx.playClick();
            onTabChange('MISSIONS');
          }}
          className="font-headline text-xl md:text-2xl font-bold tracking-tight text-[#00dbe9] hover:text-[#7df4ff] transition-colors flex items-center gap-2 cursor-pointer"
        >
          <span className="w-3 h-3 bg-[#00f0ff] rotate-45 inline-block shadow-[0_0_8px_#00f0ff]" />
          ORBITAL_CMD
        </button>
      </div>

      {/* Main View Tabs */}
      <nav className="hidden md:flex gap-8">
        <button
          onClick={() => {
            soundFx.playClick();
            onTabChange('MISSIONS');
          }}
          className={`font-mono text-xs tracking-widest py-2 transition-all cursor-pointer ${
            activeTab === 'MISSIONS'
              ? 'text-[#7df4ff] border-b-2 border-[#7df4ff] font-bold shadow-[0_4px_10px_rgba(0,240,255,0.3)]'
              : 'text-[#b9cacb] hover:text-[#7df4ff]'
          }`}
        >
          MISSIONS
        </button>

        <button
          onClick={() => {
            soundFx.playClick();
            onTabChange('SATELLITE');
          }}
          className={`font-mono text-xs tracking-widest py-2 transition-all cursor-pointer ${
            activeTab === 'SATELLITE'
              ? 'text-[#7df4ff] border-b-2 border-[#7df4ff] font-bold shadow-[0_4px_10px_rgba(0,240,255,0.3)]'
              : 'text-[#b9cacb] hover:text-[#7df4ff]'
          }`}
        >
          SATELLITE
        </button>

        <button
          onClick={() => {
            soundFx.playClick();
            onTabChange('RECORDS');
          }}
          className={`font-mono text-xs tracking-widest py-2 transition-all cursor-pointer ${
            activeTab === 'RECORDS'
              ? 'text-[#7df4ff] border-b-2 border-[#7df4ff] font-bold shadow-[0_4px_10px_rgba(0,240,255,0.3)]'
              : 'text-[#b9cacb] hover:text-[#7df4ff]'
          }`}
        >
          RECORDS
        </button>
      </nav>

      {/* Right Controls: Search, Audio Toggle, System Status */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Search Coordinates Input */}
        <form
          onSubmit={handleSearchSubmit}
          className="flex items-center border border-[#00f0ff]/30 rounded bg-[#10131a]/80 px-2 py-1 focus-within:border-[#00f0ff] transition-all"
        >
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="SEARCH_COORDS..."
            className="bg-transparent border-none text-[#7df4ff] text-xs font-mono focus:outline-none placeholder:text-[#00f0ff]/40 w-28 sm:w-36 md:w-44"
          />
          <button
            type="submit"
            title="Execute coordinate search"
            className="material-symbols-outlined text-[#7df4ff] text-base hover:text-[#ffffff] transition-colors"
            data-icon="search"
          >
            search
          </button>
        </form>

        {/* Audio Mute/Unmute Toggle */}
        <button
          onClick={onToggleAudio}
          title={isAudioMuted ? "Unmute Audio" : "Mute Audio"}
          className="p-1.5 border border-[#00f0ff]/30 text-[#00f0ff] hover:bg-[#00f0ff]/20 rounded transition-colors hidden sm:flex items-center justify-center"
        >
          <span className="material-symbols-outlined text-base" data-icon={isAudioMuted ? 'volume_off' : 'volume_up'}>
            {isAudioMuted ? 'volume_off' : 'volume_up'}
          </span>
        </button>

        {/* Disqus Comms Badge */}
        {onOpenDiscussions && (
          <button
            onClick={() => {
              soundFx.playClick();
              onOpenDiscussions();
            }}
            title="Open Orbital Disqus Communications"
            className="font-mono text-[10px] px-2 py-1 rounded border border-[#00f0ff]/30 bg-[#10131a] hover:border-[#00f0ff] text-[#7df4ff] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[13px] text-[#00f0ff]">forum</span>
            <span className="hidden sm:inline">DISQUS:</span>
            <span className="text-[#72ff70] font-bold">
              <CommentCount
                shortname='nasa-earth-command-test'
                config={{
                  url: 'https://orbital-cmd.nasa.gov/#mission-global',
                  identifier: 'orbital-global-station',
                  title: 'ORBITAL_CMD Global Planetary Transmissions',
                }}
              >
                {/* Placeholder Text */}
                Comments
              </CommentCount>
            </span>
          </button>
        )}

        {/* NASA Open API Status Badge */}
        <button
          onClick={() => {
            soundFx.playClick();
            setShowNasaModal(true);
          }}
          title="Click to view NASA Open API backend status & guardrails"
          className={`font-mono text-[10px] px-2 py-1 rounded border flex items-center gap-1.5 transition-colors cursor-pointer ${
            nasaStatus?.configured
              ? 'border-[#72ff70]/50 bg-[#72ff70]/10 text-[#72ff70]'
              : 'border-[#00f0ff]/30 bg-[#10131a] text-[#7df4ff]/70 hover:text-[#7df4ff]'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              nasaStatus?.configured ? 'bg-[#72ff70] animate-pulse' : 'bg-[#eab308]'
            }`}
          />
          <span className="hidden lg:inline">NASA_API:</span>
          <span>{nasaStatus?.configured ? 'ONLINE' : 'GUARDED'}</span>
        </button>

        {/* SYSTEM ACTIVE Button */}
        <button
          onClick={() => {
            soundFx.playTargetLock();
            onInitiateDiagnostics();
          }}
          title="Click to run orbital telemetry diagnostic"
          className="bg-[#00f0ff] text-[#00363a] font-mono text-[11px] font-bold tracking-wider px-3 md:px-4 py-1.5 rounded-sm glitch-hover flex items-center gap-2 transition-all cursor-pointer shadow-[0_0_12px_rgba(0,240,255,0.4)]"
        >
          <span className="w-2 h-2 rounded-full bg-[#FF0055] animate-ping" />
          <span className="hidden sm:inline">SYSTEM_ACTIVE</span>
          <span className="sm:hidden">ACTIVE</span>
        </button>
      </div>

      {/* NASA Open API Backend Connection Modal */}
      {showNasaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#0b0e14] border-2 border-[#00f0ff] rounded-lg max-w-lg w-full p-5 text-[#b9cacb] font-mono relative shadow-[0_0_30px_rgba(0,240,255,0.25)]">
            <div className="flex justify-between items-center border-b border-[#00f0ff]/30 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-[#00f0ff] rotate-45" />
                <h3 className="font-headline text-lg font-bold text-[#7df4ff] tracking-wider">
                  NASA OPEN API // BACKEND CONNECTION
                </h3>
              </div>
              <button
                onClick={() => setShowNasaModal(false)}
                className="text-[#b9cacb] hover:text-[#FF0055] text-lg font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed">
              <div className="p-3 bg-[#10131a] border border-[#00f0ff]/30 rounded">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[#00dbe9] font-bold">API STATUS:</span>
                  <span
                    className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                      nasaStatus?.configured
                        ? 'bg-[#72ff70]/20 text-[#72ff70] border border-[#72ff70]'
                        : 'bg-[#FF0055]/20 text-[#FF0055] border border-[#FF0055]'
                    }`}
                  >
                    {nasaStatus?.configured ? 'HTTP 200 OK (CONFIGURED)' : 'HTTP 500 (CREDENTIAL NOT CONFIGURED)'}
                  </span>
                </div>
                <p className="text-[#b9cacb] text-[11px]">
                  Backend router mounted at <code className="text-[#7df4ff]">/api/nasa</code> and root serverless handlers.
                </p>
              </div>

              <div className="p-3 bg-[#10131a] border border-[#00f0ff]/30 rounded">
                <span className="text-[#00dbe9] font-bold block mb-1">CREDENTIAL GUARDRAILS ENFORCED:</span>
                <ul className="list-disc list-inside space-y-1 text-[11px] text-[#dbfcff]">
                  <li>API credentials read ONLY inside files in repo-root <code className="text-[#00f0ff]">api/</code> via <code className="text-[#00f0ff]">process.env.NASA_API_KEY</code>.</li>
                  <li>No client-side <code className="text-[#FF0055]">VITE_</code> secrets or hardcoded keys.</li>
                  <li>If credential is missing, returns HTTP 500 with <code className="text-[#FF0055]">{`{"error":"credential not configured"}`}</code> rather than using DEMO_KEY.</li>
                  <li>Automatic recursive URL sanitization from <code className="text-[#FF0055]">http://</code> to <code className="text-[#72ff70]">https://</code> for browser safety.</li>
                </ul>
              </div>

              <div className="p-3 bg-[#10131a] border border-[#00f0ff]/30 rounded">
                <span className="text-[#00dbe9] font-bold block mb-1">SUPPORTED NASA ENDPOINTS:</span>
                <div className="grid grid-cols-2 gap-1 text-[10px]">
                  <code className="text-[#7df4ff]">/api/nasa/apod</code>
                  <span className="text-[#b9cacb]">Astronomy Picture of Day</span>
                  <code className="text-[#7df4ff]">/api/nasa/epic</code>
                  <span className="text-[#b9cacb]">DSCOVR Daily Earth</span>
                  <code className="text-[#7df4ff]">/api/nasa/earth</code>
                  <span className="text-[#b9cacb]">Landsat Earth Imagery</span>
                  <code className="text-[#7df4ff]">/api/nasa/mars</code>
                  <span className="text-[#b9cacb]">Curiosity Rover Photos</span>
                  <code className="text-[#7df4ff]">/api/nasa/neo</code>
                  <span className="text-[#b9cacb]">Near Earth Objects</span>
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setShowNasaModal(false)}
                className="px-4 py-1.5 bg-[#00f0ff] text-[#00363a] font-bold rounded hover:bg-[#7df4ff] transition-colors cursor-pointer"
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
