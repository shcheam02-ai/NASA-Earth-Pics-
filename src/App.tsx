import React, { useState, useCallback } from 'react';
import { TargetLocation, ViewTab, SideTab, LogMessage } from './types';
import { QUICK_TARGETS, INITIAL_LOGS } from './data/targets';
import { resolveLocationFromCoords, searchLocations, formatCoordinates } from './utils/geo';
import { soundFx } from './utils/audio';

import { TopNavBar } from './components/TopNavBar';
import { SideNavBar } from './components/SideNavBar';
import { GlobeView } from './components/GlobeView';
import { TerminalLogs } from './components/TerminalLogs';
import { QuickTargets } from './components/QuickTargets';
import { IntelFeed } from './components/IntelFeed';
import { Footer } from './components/Footer';
import { WikiModal } from './components/WikiModal';
import { SatelliteView } from './components/SatelliteView';
import { RecordsView } from './components/RecordsView';
import { CoordsPanel } from './components/CoordsPanel';
import { ArticleDiscussion, Article } from './components/ArticleDiscussion';
import { CommentCount } from 'disqus-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<ViewTab>('MISSIONS');
  const [sideTab, setSideTab] = useState<SideTab>('DASHBOARD');
  const [selectedTarget, setSelectedTarget] = useState<TargetLocation | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [logs, setLogs] = useState<LogMessage[]>(INITIAL_LOGS);
  const [scannedTargets, setScannedTargets] = useState<TargetLocation[]>([]);
  const [activeWikiTarget, setActiveWikiTarget] = useState<TargetLocation | null>(null);
  const [wikiModalTab, setWikiModalTab] = useState<'DOSSIER' | 'DISCUSSIONS'>('DOSSIER');
  const [showCoordsModal, setShowCoordsModal] = useState(false);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [currentSector, setCurrentSector] = useState('SECTOR_07');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const addLog = useCallback((type: LogMessage['type'], text: string) => {
    const timestamp = new Date().toTimeString().split(' ')[0];
    const newLog: LogMessage = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      type,
      text,
      timestamp,
    };
    setLogs(prev => [...prev.slice(-30), newLog]);
  }, []);

  const handleSelectTarget = useCallback((target: TargetLocation) => {
    setIsScanning(true);
    soundFx.playScanSweep();
    addLog('CMD', `Target lock acquired: ${target.name} [${target.formattedCoords}]`);
    addLog('NET', `Downlinking Landsat-9 high-resolution imagery for ${target.name}...`);

    setTimeout(() => {
      setSelectedTarget(target);
      setIsScanning(false);
      soundFx.playTargetLock();
      addLog('SAT', `Lock confirmed: Elevation ${target.elevation || 'SEA LEVEL'} // Sensor status NOMINAL`);
      
      setScannedTargets(prev => {
        if (!prev.some(t => t.id === target.id)) {
          return [target, ...prev];
        }
        return prev;
      });
    }, 900);
  }, [addLog]);

  const handleSelectCoordinates = useCallback((lat: number, lon: number) => {
    const resolved = resolveLocationFromCoords(lat, lon);
    handleSelectTarget(resolved);
  }, [handleSelectTarget]);

  const handleInitiateScan = useCallback(() => {
    setIsScanning(true);
    soundFx.playScanSweep();
    addLog('CMD', 'Orbital radar scan initiated for active sector viewport...');
    
    setTimeout(() => {
      setIsScanning(false);
      soundFx.playTargetLock();
      if (selectedTarget) {
        addLog('SAT', `Sensor sweep completed: Multi-spectral data verified for ${selectedTarget.name}.`);
      } else {
        const defaultTarget = QUICK_TARGETS[0]; // Grand Canyon
        setSelectedTarget(defaultTarget);
        addLog('SAT', `Sensor sweep locked onto nearest geological anomaly: ${defaultTarget.name} (${defaultTarget.formattedCoords}).`);
      }
    }, 1200);
  }, [addLog, selectedTarget]);

  const handleSearch = useCallback((query: string) => {
    addLog('CMD', `Searching database for '${query}'...`);
    const found = searchLocations(query);
    if (found) {
      handleSelectTarget(found);
    } else {
      addLog('WARN', `No archive matches for '${query}'. Try 'canyon', 'reef', or decimal coords '36.10, -112.11'`);
    }
  }, [addLog, handleSelectTarget]);

  const handleCommandSubmit = useCallback((cmd: string) => {
    const lower = cmd.toLowerCase().trim();
    addLog('CMD', `> ${cmd}`);

    if (lower === 'help') {
      addLog('SYSTEM', 'Available commands: scan, canyon, reef, pyramids, everest, coords, nasa, apod, epic, mars, neo, disqus, comms, clear, ping');
    } else if (lower === 'scan') {
      handleInitiateScan();
    } else if (lower === 'disqus' || lower === 'comms' || lower === 'comments') {
      addLog('CMD', 'Navigating to Orbital Comms & Disqus discussion feed at bottom of landing page...');
      if (activeTab !== 'MISSIONS') {
        setActiveTab('MISSIONS');
        setSideTab('DASHBOARD');
      }
      setTimeout(() => {
        document.getElementById('landing-disqus-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else if (lower === 'nasa') {
      addLog('CMD', 'Polling NASA Open API backend service status...');
      fetch('/api/nasa/status')
        .then(r => r.json())
        .then(data => {
          if (data.configured) {
            addLog('SAT', `NASA API backend status: ONLINE (Key configured). Endpoints: ${data.endpoints.join(', ')}`);
          } else {
            addLog('WARN', 'NASA API backend status: GUARDED (HTTP 500 on request). NASA_API_KEY is not configured in environment.');
          }
        })
        .catch(err => addLog('WARN', `NASA status check failed: ${err.message}`));
    } else if (lower === 'apod') {
      addLog('CMD', 'Requesting Astronomy Picture of the Day from /api/nasa/apod...');
      fetch('/api/nasa/apod')
        .then(async r => {
          const body = await r.json();
          if (r.ok) {
            addLog('SAT', `NASA APOD DOWNLINK: "${body.title}" [${body.date}]. Source: ${body.url}`);
          } else {
            addLog('WARN', `NASA APOD HTTP ${r.status}: ${JSON.stringify(body)}`);
          }
        })
        .catch(err => addLog('WARN', `APOD fetch error: ${err.message}`));
    } else if (lower === 'epic') {
      addLog('CMD', 'Requesting DSCOVR EPIC Earth imagery from /api/nasa/epic...');
      fetch('/api/nasa/epic')
        .then(async r => {
          const body = await r.json();
          if (r.ok) {
            const count = Array.isArray(body) ? body.length : 0;
            addLog('SAT', `NASA EPIC DOWNLINK: Received ${count} DSCOVR full-disc captures.`);
          } else {
            addLog('WARN', `NASA EPIC HTTP ${r.status}: ${JSON.stringify(body)}`);
          }
        })
        .catch(err => addLog('WARN', `EPIC fetch error: ${err.message}`));
    } else if (lower === 'mars') {
      addLog('CMD', 'Requesting Curiosity Rover photos from /api/nasa/mars...');
      fetch('/api/nasa/mars')
        .then(async r => {
          const body = await r.json();
          if (r.ok) {
            const photos = body.photos || body;
            addLog('SAT', `NASA MARS DOWNLINK: Received ${Array.isArray(photos) ? photos.length : 0} rover photos.`);
          } else {
            addLog('WARN', `NASA MARS HTTP ${r.status}: ${JSON.stringify(body)}`);
          }
        })
        .catch(err => addLog('WARN', `Mars fetch error: ${err.message}`));
    } else if (lower === 'neo') {
      addLog('CMD', 'Requesting Near Earth Objects telemetry from /api/nasa/neo...');
      fetch('/api/nasa/neo')
        .then(async r => {
          const body = await r.json();
          if (r.ok) {
            const elementCount = body.element_count || 0;
            addLog('SAT', `NASA NEO DOWNLINK: Tracking ${elementCount} Near-Earth Asteroid orbits.`);
          } else {
            addLog('WARN', `NASA NEO HTTP ${r.status}: ${JSON.stringify(body)}`);
          }
        })
        .catch(err => addLog('WARN', `NEO fetch error: ${err.message}`));
    } else if (lower === 'clear') {
      setLogs([]);
      addLog('SYSTEM', 'Terminal event log buffer cleared.');
    } else if (lower === 'ping') {
      addLog('NET', 'Orbital telemetry ping: 11ms latency to LEO satellite array.');
    } else if (lower.startsWith('coords')) {
      const parts = lower.replace('coords', '').trim().split(/[,\s]+/);
      if (parts.length >= 2) {
        const lat = parseFloat(parts[0]);
        const lon = parseFloat(parts[1]);
        if (!isNaN(lat) && !isNaN(lon)) {
          handleSelectCoordinates(lat, lon);
          return;
        }
      }
      setShowCoordsModal(true);
    } else {
      // Check target search
      const target = searchLocations(lower);
      if (target) {
        handleSelectTarget(target);
      } else {
        addLog('WARN', `Unrecognized command: '${cmd}'. Type 'help' for manual.`);
      }
    }
  }, [addLog, handleInitiateScan, handleSelectCoordinates, handleSelectTarget]);

  const handleToggleAudio = useCallback(() => {
    const muted = soundFx.toggleMute();
    setIsAudioMuted(muted);
    addLog('SYSTEM', `Audio synthesizer ${muted ? 'MUTED' : 'ACTIVATED'}.`);
  }, [addLog]);

  const handleInitiateDiagnostics = useCallback(() => {
    addLog('SYSTEM', 'Running full orbital diagnostics suite...');
    soundFx.playScanSweep();
    setTimeout(() => {
      addLog('NET', 'Orbital transponder: NOMINAL (Signal: -48 dBm)');
      addLog('DATA', 'Spectrometer: CALIBRATED (Bands 1-11 active)');
      addLog('SYSTEM', 'ALL SYSTEMS GREEN // STATUS: 100% OPERATIONAL');
    }, 600);
  }, [addLog]);

  const handleSectorChange = () => {
    const sectors = ['SECTOR_07', 'SECTOR_12', 'SECTOR_03', 'SECTOR_09'];
    const nextIdx = (sectors.indexOf(currentSector) + 1) % sectors.length;
    const nextSector = sectors[nextIdx];
    setCurrentSector(nextSector);
    soundFx.playClick();
    addLog('SYSTEM', `Orbital relay shifted to ${nextSector}.`);
  };

  const handleSideTabChange = (tab: SideTab) => {
    setSideTab(tab);
    if (tab === 'DASHBOARD') {
      setActiveTab('MISSIONS');
    } else if (tab === 'LIVE_FEED') {
      setActiveTab('SATELLITE');
    } else if (tab === 'TARGETS') {
      setActiveTab('MISSIONS');
    } else if (tab === 'COORDS') {
      setShowCoordsModal(true);
    }
  };

  const landingArticle: Article = selectedTarget
    ? {
        id: selectedTarget.id,
        title: `${selectedTarget.name} - Orbital Mission Dossier`,
        url: selectedTarget.wikiUrl || `https://orbital-cmd.nasa.gov/#target-${selectedTarget.id}`,
      }
    : {
        id: 'orbital-landing-global',
        title: 'ORBITAL_CMD Planetary Communications Network',
        url: 'https://orbital-cmd.nasa.gov/#mission-landing',
      };

  return (
    <div id="orbital-app-root" className="h-screen w-screen overflow-hidden flex flex-col bg-[#05070A] text-[#e1e2eb]">
      {/* Top Navigation Bar */}
      <TopNavBar
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          if (tab === 'MISSIONS') setSideTab('DASHBOARD');
          if (tab === 'SATELLITE') setSideTab('LIVE_FEED');
        }}
        onSearch={handleSearch}
        isAudioMuted={isAudioMuted}
        onToggleAudio={handleToggleAudio}
        onInitiateDiagnostics={handleInitiateDiagnostics}
        onOpenDiscussions={() => {
          if (activeTab !== 'MISSIONS') {
            setActiveTab('MISSIONS');
            setSideTab('DASHBOARD');
          }
          setTimeout(() => {
            document.getElementById('landing-disqus-section')?.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        }}
      />

      {/* Main Workspace Frame */}
      <div className="flex flex-1 pt-16 pb-9 overflow-hidden">
        {/* Left Side Navigation Bar */}
        <SideNavBar
          activeTab={sideTab}
          onTabChange={handleSideTabChange}
          onInitiateScan={handleInitiateScan}
          currentSector={currentSector}
          onSectorChange={handleSectorChange}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(prev => !prev)}
        />

        {/* Dynamic Center/Right Content Area based on Active Tab */}
        <main className={`flex-1 ${isSidebarCollapsed ? 'ml-16' : 'ml-16 md:ml-56 lg:ml-60'} transition-[margin] duration-300 relative flex flex-col overflow-y-auto overflow-x-hidden scroll-smooth`}>
          {activeTab === 'MISSIONS' && (
            <div className="w-full flex flex-col">
              {/* Top Viewscreen and Intelligence Grid (fills initial viewport) */}
              <div
                id="orbital-viewscreen-top"
                className="w-full min-h-[calc(100vh-6.25rem)] grid grid-cols-1 md:grid-cols-4 gap-3 md:gap-4 p-3 md:p-4 shrink-0"
              >
                {/* Central Viewscreen: 3D Holographic Globe + Event Log (3/4 of the page) */}
                <section className="md:col-span-3 h-full relative rounded-lg border border-[#00f0ff]/30 hud-panel overflow-hidden flex flex-col min-h-[400px] md:min-h-0 shadow-[0_0_20px_rgba(0,240,255,0.08)]">
                  {/* 3D Interactive Three.js Globe */}
                  <div className="relative w-full flex-1 overflow-hidden min-h-0">
                    <GlobeView
                      selectedTarget={selectedTarget}
                      onSelectCoordinates={handleSelectCoordinates}
                      isScanning={isScanning}
                      onInitiateScan={handleInitiateScan}
                      allTargets={QUICK_TARGETS}
                    />
                  </div>

                  {/* Bottom Event Log / Terminal Panel */}
                  <TerminalLogs
                    logs={logs}
                    onCommandSubmit={handleCommandSubmit}
                  />
                </section>

                {/* Right Panel: SATELLITE INTEL & QUICK TARGETS (1/4 of the page) */}
                <section className="md:col-span-1 h-full flex flex-col gap-3 md:gap-4 overflow-y-auto min-h-0 pr-0.5">
                  {/* Quick Targets list */}
                  <QuickTargets
                    targets={QUICK_TARGETS}
                    selectedTarget={selectedTarget}
                    onSelectTarget={handleSelectTarget}
                  />

                  {/* Satellite Intel Feed Card */}
                  <IntelFeed
                    target={selectedTarget}
                    isScanning={isScanning}
                    onOpenWikiModal={(t, initialTab = 'DOSSIER') => {
                      setWikiModalTab(initialTab);
                      setActiveWikiTarget(t);
                    }}
                  />

                  {/* Quick jump trigger to Disqus at bottom of landing page */}
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      document.getElementById('landing-disqus-section')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-full py-2.5 px-3 bg-[#10131a] hover:bg-[#00f0ff]/10 border border-[#00f0ff]/30 hover:border-[#00f0ff] text-[#7df4ff] rounded flex items-center justify-between text-xs font-mono transition-colors cursor-pointer shrink-0"
                    title="Jump down to Disqus community discussions at the bottom of the landing page"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-sm text-[#00f0ff]">chat_bubble</span>
                      <span className="font-bold">DISQUS COMMS ↓</span>
                    </div>
                    <span className="text-[10px] text-[#72ff70] bg-[#72ff70]/10 border border-[#72ff70]/30 px-1.5 py-0.5 rounded">
                      <CommentCount
                        shortname='nasa-earth-command-test'
                        config={{
                          url: landingArticle.url,
                          identifier: landingArticle.id,
                          title: landingArticle.title,
                        }}
                      >
                        Comments
                      </CommentCount>
                    </span>
                  </button>
                </section>
              </div>

              {/* Bottom of Landing Page: Disqus Discussions Section */}
              <section
                id="landing-disqus-section"
                className="w-full px-3 md:px-6 py-6 pb-24 max-w-6xl mx-auto"
              >
                <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#00f0ff]/20 pb-3">
                  <div>
                    <h2 className="text-base font-bold text-[#7df4ff] tracking-wider uppercase font-mono flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#00f0ff] animate-pulse" />
                      COMMUNITY DISQUS TRANSMISSIONS
                    </h2>
                    <p className="text-xs text-[#b9cacb]/80 font-mono mt-0.5">
                      Mission debriefing & planetary telemetry discussion board at landing base
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.playClick();
                        document.getElementById('orbital-viewscreen-top')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="flex items-center gap-1.5 text-xs text-[#00f0ff] hover:text-[#7df4ff] font-mono hover:underline cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-sm">arrow_upward</span>
                      <span>BACK TO TOP</span>
                    </button>
                  </div>
                </div>

                <ArticleDiscussion
                  article={landingArticle}
                  shortname="nasa-earth-command-test"
                  language="zh_TW"
                  availableTargets={QUICK_TARGETS.map(t => ({ id: t.id, name: t.name }))}
                  selectedTargetId={selectedTarget?.id || 'global'}
                  onSelectTargetId={(id) => {
                    if (id === 'global') {
                      setSelectedTarget(null);
                    } else {
                      const found = QUICK_TARGETS.find(t => t.id === id);
                      if (found) handleSelectTarget(found);
                    }
                  }}
                  onScrollToTop={() => {
                    document.getElementById('orbital-viewscreen-top')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                />
              </section>
            </div>
          )}

          {activeTab === 'SATELLITE' && (
            <SatelliteView />
          )}

          {activeTab === 'RECORDS' && (
            <RecordsView
              scannedTargets={scannedTargets}
              onJumpToTarget={(t) => {
                handleSelectTarget(t);
                setActiveTab('MISSIONS');
                setSideTab('DASHBOARD');
              }}
            />
          )}
        </main>
      </div>

      {/* Application Footer */}
      <Footer />

      {/* Coordinate Entry Modal */}
      {showCoordsModal && (
        <CoordsPanel
          currentLat={selectedTarget ? selectedTarget.lat : 0}
          currentLon={selectedTarget ? selectedTarget.lon : 0}
          onApplyCoords={(lat, lon) => {
            handleSelectCoordinates(lat, lon);
            setShowCoordsModal(false);
          }}
          onClose={() => setShowCoordsModal(false)}
        />
      )}

      {/* Wikipedia Telemetry & Discussions Modal */}
      {activeWikiTarget && (
        <WikiModal
          target={activeWikiTarget}
          initialTab={wikiModalTab}
          onClose={() => setActiveWikiTarget(null)}
        />
      )}
    </div>
  );
}
