import React, { useState, useEffect } from 'react';
import { CommentCount } from 'disqus-react';
import { TargetLocation, SensorMode } from '../types';
import { soundFx } from '../utils/audio';
import { fetchNasaApod, fetchNasaEpic, NasaApod, NasaEpicItem } from '../utils/nasaClient';

interface IntelFeedProps {
  target: TargetLocation | null;
  isScanning: boolean;
  onOpenWikiModal: (target: TargetLocation, initialTab?: 'DOSSIER' | 'DISCUSSIONS') => void;
}

type IntelSource = 'TARGET' | 'NASA_APOD' | 'NASA_EPIC';

export const IntelFeed: React.FC<IntelFeedProps> = ({
  target,
  isScanning,
  onOpenWikiModal,
}) => {
  const [activeSource, setActiveSource] = useState<IntelSource>('TARGET');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [sensorMode, setSensorMode] = useState<SensorMode>('TRUE_COLOR');

  // NASA Open API states
  const [apodData, setApodData] = useState<NasaApod | null>(null);
  const [epicData, setEpicData] = useState<NasaEpicItem[] | null>(null);
  const [nasaLoading, setNasaLoading] = useState(false);
  const [nasaError, setNasaError] = useState<string | null>(null);

  // Load NASA data on demand when switching to NASA modes
  useEffect(() => {
    if (activeSource === 'NASA_APOD' && !apodData && !nasaLoading) {
      setNasaLoading(true);
      setNasaError(null);
      fetchNasaApod().then(res => {
        setNasaLoading(false);
        if (res.success && res.data) {
          setApodData(res.data);
        } else {
          setNasaError(res.error || 'Failed to downlink NASA APOD');
        }
      });
    } else if (activeSource === 'NASA_EPIC' && !epicData && !nasaLoading) {
      setNasaLoading(true);
      setNasaError(null);
      fetchNasaEpic().then(res => {
        setNasaLoading(false);
        if (res.success && res.data) {
          setEpicData(res.data);
        } else {
          setNasaError(res.error || 'Failed to downlink NASA EPIC');
        }
      });
    }
  }, [activeSource, apodData, epicData, nasaLoading]);

  const handleRetryNasa = () => {
    setNasaLoading(true);
    setNasaError(null);
    if (activeSource === 'NASA_APOD') {
      fetchNasaApod().then(res => {
        setNasaLoading(false);
        if (res.success && res.data) setApodData(res.data);
        else setNasaError(res.error || 'credential not configured');
      });
    } else if (activeSource === 'NASA_EPIC') {
      fetchNasaEpic().then(res => {
        setNasaLoading(false);
        if (res.success && res.data) setEpicData(res.data);
        else setNasaError(res.error || 'credential not configured');
      });
    }
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.5, 3.5));
    soundFx.playClick();
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => {
      const next = Math.max(prev - 0.5, 1);
      if (next === 1) setPanOffset({ x: 0, y: 0 });
      return next;
    });
    soundFx.playClick();
  };

  const handleResetZoom = () => {
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
    soundFx.playClick();
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomLevel > 1) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && zoomLevel > 1) {
      setPanOffset({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Spectral filter styles based on selected sensor mode
  const getFilterStyle = () => {
    switch (sensorMode) {
      case 'INFRARED':
        return 'hue-rotate-90 saturate-200 contrast-125';
      case 'NIGHT_LIGHTS':
        return 'invert contrast-150 brightness-75 hue-rotate-180';
      case 'TRUE_COLOR':
      default:
        return '';
    }
  };

  // Current display image based on active source
  let currentImageSrc = target?.satelliteImage;
  let currentImageAlt = target?.satelliteImageAlt || target?.name;
  if (activeSource === 'NASA_APOD' && apodData?.url) {
    currentImageSrc = apodData.url;
    currentImageAlt = apodData.title;
  } else if (activeSource === 'NASA_EPIC' && epicData && epicData.length > 0) {
    currentImageSrc = epicData[0].image_url;
    currentImageAlt = epicData[0].caption || 'NASA DSCOVR EPIC Earth Image';
  }

  return (
    <div id="intel-feed-card" className="border border-[#00f0ff]/30 hud-panel rounded-lg p-3 sm:p-4 flex-1 flex flex-col relative overflow-hidden">
      {/* Scanning Line overlay */}
      <div className="scanning-line" />

      {/* Header Tabs: TARGET vs NASA APOD vs NASA EPIC */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2.5 pb-2 border-b border-[#00f0ff]/20">
        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              soundFx.playClick();
              setActiveSource('TARGET');
            }}
            className={`font-mono text-[10px] px-2 py-0.5 rounded border transition-colors cursor-pointer ${
              activeSource === 'TARGET'
                ? 'border-[#00f0ff] bg-[#00f0ff]/20 text-[#7df4ff] font-bold'
                : 'border-[#00f0ff]/20 text-[#00f0ff]/60 hover:text-[#7df4ff]'
            }`}
          >
            TARGET
          </button>
          <button
            onClick={() => {
              soundFx.playClick();
              setActiveSource('NASA_APOD');
            }}
            title="NASA Astronomy Picture of the Day"
            className={`font-mono text-[10px] px-2 py-0.5 rounded border transition-colors cursor-pointer ${
              activeSource === 'NASA_APOD'
                ? 'border-[#72ff70] bg-[#72ff70]/20 text-[#72ff70] font-bold'
                : 'border-[#00f0ff]/20 text-[#00f0ff]/60 hover:text-[#72ff70]'
            }`}
          >
            NASA_APOD
          </button>
          <button
            onClick={() => {
              soundFx.playClick();
              setActiveSource('NASA_EPIC');
            }}
            title="NASA DSCOVR Full-Disc Earth Imagery"
            className={`font-mono text-[10px] px-2 py-0.5 rounded border transition-colors cursor-pointer ${
              activeSource === 'NASA_EPIC'
                ? 'border-[#f5d9ff] bg-[#f5d9ff]/20 text-[#f5d9ff] font-bold'
                : 'border-[#00f0ff]/20 text-[#00f0ff]/60 hover:text-[#f5d9ff]'
            }`}
          >
            NASA_EPIC
          </button>
        </div>

        {activeSource === 'TARGET' && (
          <div className="flex items-center gap-1 text-[9px] font-mono">
            <button
              onClick={() => { setSensorMode('TRUE_COLOR'); soundFx.playClick(); }}
              className={`px-1.5 py-0.5 rounded border ${
                sensorMode === 'TRUE_COLOR' ? 'border-[#00f0ff] text-[#7df4ff] bg-[#00f0ff]/20' : 'border-transparent text-[#b9cacb]'
              }`}
            >
              RGB
            </button>
            <button
              onClick={() => { setSensorMode('INFRARED'); soundFx.playClick(); }}
              className={`px-1.5 py-0.5 rounded border ${
                sensorMode === 'INFRARED' ? 'border-[#FF0055] text-[#FF0055] bg-[#FF0055]/20' : 'border-transparent text-[#b9cacb]'
              }`}
            >
              IR
            </button>
          </div>
        )}
      </div>

      {/* Satellite / Space Image Viewport */}
      <div
        className="w-full h-44 sm:h-48 border border-[#00f0ff]/40 relative bg-[#0b0e14] overflow-hidden flex items-center justify-center select-none cursor-crosshair group"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Loading Spinner */}
        {nasaLoading ? (
          <div className="flex flex-col items-center justify-center gap-2 text-center p-4">
            <span className="material-symbols-outlined text-[#00f0ff] text-3xl animate-spin">
              progress_activity
            </span>
            <span className="font-mono text-xs text-[#7df4ff] tracking-wider animate-pulse">
              DOWNLINKING NASA TELEMETRY...
            </span>
          </div>
        ) : activeSource !== 'TARGET' && nasaError ? (
          /* NASA Credential Guardrail Notice */
          <div className="w-full h-full p-3 flex flex-col justify-center items-center text-center bg-[#10131a]/95 text-xs font-mono">
            <span className="text-[#FF0055] font-bold mb-1 flex items-center gap-1">
              <span className="material-symbols-outlined text-base">lock</span>
              HTTP 500: {nasaError}
            </span>
            <p className="text-[#b9cacb] text-[11px] max-w-[280px] leading-tight mb-2">
              NASA Open API credential not configured. Add <code className="text-[#00f0ff]">NASA_API_KEY</code> in Settings/Environment.
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleRetryNasa}
                className="px-2 py-1 bg-[#00f0ff]/20 hover:bg-[#00f0ff]/30 text-[#00f0ff] border border-[#00f0ff]/40 rounded text-[10px] cursor-pointer"
              >
                ↻ RETRY DOWNLINK
              </button>
              <a
                href="https://api.nasa.gov"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2 py-1 bg-[#10131a] hover:bg-[#10131a]/70 text-[#7df4ff] border border-[#00f0ff]/20 rounded text-[10px] flex items-center gap-1"
              >
                <span>GET KEY (FREE)</span>
                <span className="material-symbols-outlined text-[12px]">open_in_new</span>
              </a>
            </div>
          </div>
        ) : currentImageSrc ? (
          <img
            src={currentImageSrc}
            alt={currentImageAlt}
            className={`w-full h-full object-cover transition-transform duration-150 ${getFilterStyle()} ${
              zoomLevel > 1 ? 'cursor-grab active:cursor-grabbing' : ''
            }`}
            style={{
              transform: `scale(${zoomLevel}) translate(${panOffset.x / zoomLevel}px, ${panOffset.y / zoomLevel}px)`,
              transition: isDragging ? 'none' : 'transform 0.2s ease-out',
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#10131a] text-xs text-[#00f0ff]/40 font-mono">
            [AWAITING ORBITAL TELEMETRY]
          </div>
        )}

        {/* Crosshair Overlay */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="w-full h-[1px] bg-[#00f0ff]/30 top-1/2 absolute" />
          <div className="h-full w-[1px] bg-[#00f0ff]/30 left-1/2 absolute" />
          <div className="w-8 h-8 border border-[#00f0ff]/40 rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>

        {/* Zoom Controls Overlay */}
        <div className="absolute bottom-2 right-2 flex items-center gap-1 z-20 bg-[#05070A]/85 border border-[#00f0ff]/30 p-0.5 rounded">
          <button
            onClick={handleZoomIn}
            title="Zoom In"
            className="w-6 h-6 flex items-center justify-center text-xs font-bold text-[#7df4ff] hover:bg-[#00f0ff]/20 rounded cursor-pointer"
          >
            +
          </button>
          <span className="text-[9px] font-mono text-[#b9cacb] px-1">
            {zoomLevel.toFixed(1)}x
          </span>
          <button
            onClick={handleZoomOut}
            title="Zoom Out"
            className="w-6 h-6 flex items-center justify-center text-xs font-bold text-[#7df4ff] hover:bg-[#00f0ff]/20 rounded cursor-pointer"
          >
            -
          </button>
          {zoomLevel > 1 && (
            <button
              onClick={handleResetZoom}
              title="Reset Zoom"
              className="text-[9px] font-mono text-[#FF0055] px-1 hover:underline cursor-pointer"
            >
              RST
            </button>
          )}
        </div>

        {/* Scanning State Overlay */}
        {isScanning && (
          <div className="absolute inset-0 bg-[#10131a]/85 backdrop-blur-xs flex flex-col items-center justify-center z-10">
            <span className="material-symbols-outlined text-[#00f0ff] animate-spin text-2xl mb-1.5" data-icon="radar">
              radar
            </span>
            <span className="font-mono text-xs text-[#00f0ff] tracking-widest animate-pulse font-bold">
              SCANNING...
            </span>
          </div>
        )}
      </div>

      {/* Target or NASA Payload Details */}
      <div className="mt-3 flex-1 flex flex-col">
        {activeSource === 'NASA_APOD' ? (
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h4 className="font-headline text-[15px] font-bold text-[#72ff70] tracking-wider truncate">
                {apodData?.title || 'NASA APOD TELEMETRY'}
              </h4>
              <span className="text-[10px] font-mono text-[#b9cacb]">
                {apodData?.date || 'DAILY CAPTURE'}
              </span>
            </div>
            {apodData?.copyright && (
              <span className="text-[9px] font-mono text-[#00dbe9]/70 block mt-0.5">
                CREDIT: {apodData.copyright}
              </span>
            )}
            <p className="font-mono text-xs text-[#b9cacb] mt-2 line-clamp-3 leading-relaxed">
              {apodData?.explanation || 'NASA Astronomy Picture of the Day provides high-resolution cosmic imagery direct from deep space missions.'}
            </p>
          </div>
        ) : activeSource === 'NASA_EPIC' ? (
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h4 className="font-headline text-[15px] font-bold text-[#f5d9ff] tracking-wider truncate">
                DSCOVR EPIC // FULL DISC
              </h4>
              <span className="text-[10px] font-mono text-[#b9cacb]">
                {epicData?.[0]?.date || 'LIVE ORBIT'}
              </span>
            </div>
            <p className="font-mono text-xs text-[#b9cacb] mt-2 line-clamp-3 leading-relaxed">
              {epicData?.[0]?.caption || 'Earth Polychromatic Imaging Camera (EPIC) aboard the DSCOVR satellite in Lagrange Point 1 captures daily full-disc Earth perspectives.'}
            </p>
          </div>
        ) : (
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h4 className="font-headline text-[17px] font-bold text-[#7df4ff] tracking-wider truncate">
                {target ? target.name : 'TARGET_LOC'}
              </h4>
              {target?.country && (
                <span className="text-[10px] font-mono text-[#b9cacb] uppercase truncate">
                  {target.country}
                </span>
              )}
            </div>

            {/* Badges / Chips */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {target ? (
                <>
                  {target.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className={`border font-mono text-[9px] px-1.5 py-0.5 uppercase tracking-wider ${
                        idx === 0
                          ? 'border-[#72ff70] text-[#72ff70]'
                          : idx === 1
                          ? 'border-[#f5d9ff] text-[#f5d9ff]'
                          : 'border-[#00f0ff]/40 text-[#7df4ff]'
                      }`}
                    >
                      {tag}
                    </span>
                  ))}
                  {target.elevation && (
                    <span className="border border-[#00f0ff]/40 text-[#00dbe9] font-mono text-[9px] px-1.5 py-0.5">
                      ELEV: {target.elevation}
                    </span>
                  )}
                </>
              ) : (
                <>
                  <span className="border border-[#72ff70] text-[#72ff70] font-mono text-[10px] px-2 py-0.5">
                    TERRAIN
                  </span>
                  <span className="border border-[#f5d9ff] text-[#f5d9ff] font-mono text-[10px] px-2 py-0.5">
                    HIGH_RES
                  </span>
                </>
              )}
            </div>

            {/* Narrative / Educational text */}
            <p className="font-mono text-xs text-[#b9cacb] mt-2.5 line-clamp-3 leading-relaxed">
              {target
                ? target.description
                : 'Awaiting detailed telemetry. Select a quick target or input coordinates to retrieve archived orbital imagery and geological data.'}
            </p>

            {/* Fun Fact Callout for Kids */}
            {target?.funFactForKids && (
              <div className="mt-2 text-[11px] font-mono bg-[#00f0ff]/10 border-l-2 border-[#00f0ff] p-1.5 text-[#dbfcff]">
                <strong className="text-[#00f0ff]">MISSION TIP: </strong>
                {target.funFactForKids}
              </div>
            )}
          </div>
        )}

        {/* Wikipedia Link, Disqus Comms, & Sensor Tag */}
        <div className="mt-auto pt-2 border-t border-[#00f0ff]/20 flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex items-center gap-2">
            {target ? (
              <>
                <button
                  onClick={() => {
                    soundFx.playClick();
                    onOpenWikiModal(target, 'DOSSIER');
                  }}
                  className="flex items-center gap-1 text-[#00f0ff] hover:text-[#7df4ff] font-mono text-xs font-bold hover:underline transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm" data-icon="open_in_new">
                    open_in_new
                  </span>
                  WIKI
                </button>
                <button
                  onClick={() => {
                    soundFx.playClick();
                    onOpenWikiModal(target, 'DISCUSSIONS');
                  }}
                  className="flex items-center gap-1 text-[#72ff70] hover:text-[#00f0ff] font-mono text-[11px] transition-colors cursor-pointer bg-[#72ff70]/10 hover:bg-[#72ff70]/20 border border-[#72ff70]/30 px-1.5 py-0.5 rounded"
                  title="View Disqus community discussions for this target"
                >
                  <span className="material-symbols-outlined text-[13px]">chat_bubble</span>
                  <CommentCount
                    shortname='nasa-earth-command-test'
                    config={{
                      url: target.wikiUrl,
                      identifier: target.id,
                      title: `${target.name} - Orbital Mission Dossier`,
                    }}
                  >
                    {/* Placeholder Text */}
                    Comments
                  </CommentCount>
                </button>
              </>
            ) : (
              <a
                href="https://en.wikipedia.org/wiki/Earth"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-[#00f0ff]/60 hover:text-[#00f0ff] font-mono text-xs transition-colors"
              >
                <span className="material-symbols-outlined text-sm" data-icon="open_in_new">
                  open_in_new
                </span>
                WIKI_ARCHIVE
              </a>
            )}
          </div>

          <span className="font-mono text-[10px] text-[#00f0ff]/60">
            {activeSource === 'NASA_APOD'
              ? 'NASA APOD // OPEN API'
              : activeSource === 'NASA_EPIC'
              ? 'NASA DSCOVR // L1 SENSOR'
              : 'LANDSAT-9 OLI-2'}
          </span>
        </div>
      </div>
    </div>
  );
};

