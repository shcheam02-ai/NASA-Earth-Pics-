import React, { useEffect, useState } from 'react';
import { CommentCount } from 'disqus-react';
import { TargetLocation } from '../types';
import { soundFx } from '../utils/audio';

interface WikiModalProps {
  target: TargetLocation | null;
  initialTab?: 'DOSSIER' | 'DISCUSSIONS';
  onClose: () => void;
}

export const WikiModal: React.FC<WikiModalProps> = ({ target, initialTab = 'DOSSIER', onClose }) => {
  const [activeTab, setActiveTab] = useState<'DOSSIER' | 'DISCUSSIONS'>(initialTab);
  const [wikiExtract, setWikiExtract] = useState<string | null>(null);
  const [wikiThumbnail, setWikiThumbnail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, target]);

  useEffect(() => {
    if (!target) return;

    let isMounted = true;
    setIsLoading(true);

    // Fetch official summary from Wikipedia REST API (CORS friendly)
    const pageTitle = target.wikiTitle || target.name.replace(/\s+/g, '_');
    fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(pageTitle)}`)
      .then(res => {
        if (!res.ok) throw new Error('Wiki fetch status not ok');
        return res.json();
      })
      .then(data => {
        if (isMounted) {
          if (data.extract) setWikiExtract(data.extract);
          if (data.thumbnail?.source) setWikiThumbnail(data.thumbnail.source);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setWikiExtract(target.description);
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [target]);

  if (!target) return null;

  const article = {
    url: target.wikiUrl,
    id: target.id,
    title: `${target.name} - ${target.category} Orbital Archive`,
  };

  return (
    <div
      id="wiki-archive-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#05070A]/85 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-[#0b0e14] border-2 border-[#00f0ff] p-5 rounded-lg shadow-[0_0_30px_rgba(0,240,255,0.4)] relative font-mono text-[#e1e2eb] max-h-[88vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex justify-between items-center border-b border-[#00f0ff]/30 pb-3 mb-3">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 bg-[#00f0ff] animate-ping" />
            <h3 className="font-headline text-xl font-bold text-[#7df4ff] tracking-wider">
              ORBITAL ARCHIVE // {target.name}
            </h3>
            {/* CommentCount Badge in Header */}
            <div
              onClick={() => {
                soundFx.playClick();
                setActiveTab('DISCUSSIONS');
              }}
              title="Click to view discussions"
              className="hidden sm:flex items-center gap-1.5 text-xs text-[#72ff70] bg-[#72ff70]/10 hover:bg-[#72ff70]/20 border border-[#72ff70]/30 px-2 py-0.5 rounded cursor-pointer transition-colors"
            >
              <span className="material-symbols-outlined text-sm">chat_bubble</span>
              <CommentCount
                shortname='nasa-earth-command-test'
                config={{
                  url: article.url,
                  identifier: article.id,
                  title: article.title,
                }}
              >
                {/* Placeholder Text */}
                Comments
              </CommentCount>
            </div>
          </div>
          <button
            onClick={() => {
              soundFx.playClick();
              onClose();
            }}
            className="text-[#b9cacb] hover:text-[#FF0055] font-bold text-lg px-2 transition-colors cursor-pointer"
          >
            [X]
          </button>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="flex border-b border-[#00f0ff]/30 mb-3 gap-2 text-xs">
          <button
            onClick={() => {
              soundFx.playClick();
              setActiveTab('DOSSIER');
            }}
            className={`px-3 py-1.5 font-bold tracking-wider transition-colors cursor-pointer border-b-2 ${
              activeTab === 'DOSSIER'
                ? 'text-[#7df4ff] border-[#00f0ff] bg-[#00f0ff]/10'
                : 'text-[#b9cacb] border-transparent hover:text-[#7df4ff]'
            }`}
          >
            TELEMETRY DOSSIER
          </button>
          <button
            onClick={() => {
              soundFx.playClick();
              setActiveTab('DISCUSSIONS');
            }}
            className={`px-3 py-1.5 font-bold tracking-wider transition-colors cursor-pointer border-b-2 flex items-center gap-2 ${
              activeTab === 'DISCUSSIONS'
                ? 'text-[#7df4ff] border-[#00f0ff] bg-[#00f0ff]/10'
                : 'text-[#b9cacb] border-transparent hover:text-[#7df4ff]'
            }`}
          >
            <span>DISQUS TRANSMISSIONS</span>
            <span className="text-[10px] bg-[#72ff70]/20 text-[#72ff70] border border-[#72ff70]/30 px-1.5 py-0.2 rounded">
              <CommentCount
                shortname='nasa-earth-command-test'
                config={{
                  url: article.url,
                  identifier: article.id,
                  title: article.title,
                }}
              >
                Comments
              </CommentCount>
            </span>
          </button>
        </div>

        {/* Modal Content Area */}
        <div className="overflow-y-auto pr-2 space-y-4 flex-1">
          {activeTab === 'DOSSIER' && (
            <>
              {/* Quick Telemetry Banner */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#10131a] p-2.5 border border-[#00f0ff]/20 text-xs">
                <div>
                  <span className="text-[#00f0ff]/60 block text-[10px]">COORDINATES</span>
                  <strong className="text-[#7df4ff]">{target.formattedCoords}</strong>
                </div>
                <div>
                  <span className="text-[#00f0ff]/60 block text-[10px]">CATEGORY</span>
                  <strong className="text-[#72ff70]">{target.category}</strong>
                </div>
                <div>
                  <span className="text-[#00f0ff]/60 block text-[10px]">ELEVATION</span>
                  <strong className="text-[#f5d9ff]">{target.elevation || 'SEA LEVEL'}</strong>
                </div>
                <div>
                  <span className="text-[#00f0ff]/60 block text-[10px]">REGION</span>
                  <strong className="text-[#e1e2eb] truncate block">{target.country || 'GLOBAL'}</strong>
                </div>
              </div>

              {/* High-res imagery comparison */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="border border-[#00f0ff]/30 p-1.5 bg-[#10131a]">
                  <div className="text-[10px] text-[#00dbe9] mb-1">NASA ORBITAL CAPTURE</div>
                  <img
                    src={target.satelliteImage}
                    alt={target.name}
                    className="w-full h-36 object-cover rounded"
                  />
                </div>
                {wikiThumbnail && (
                  <div className="border border-[#00f0ff]/30 p-1.5 bg-[#10131a]">
                    <div className="text-[10px] text-[#00dbe9] mb-1">GROUND/TELESCOPE ARCHIVE</div>
                    <img
                      src={wikiThumbnail}
                      alt="Wikipedia Reference"
                      className="w-full h-36 object-cover rounded"
                    />
                  </div>
                )}
              </div>

              {/* Fun Fact for Kids */}
              {target.funFactForKids && (
                <div className="p-3 bg-[#00f0ff]/10 border-l-4 border-[#00f0ff] text-xs leading-relaxed text-[#dbfcff]">
                  <strong className="text-[#00f0ff] block mb-1">KID COMMANDER BRIEFING:</strong>
                  {target.funFactForKids}
                </div>
              )}

              {/* Wikipedia Educational Summary */}
              <div>
                <span className="text-xs text-[#00dbe9] font-bold block mb-1">
                  EDUCATIONAL TELEMETRY (WIKIPEDIA ARCHIVE):
                </span>
                {isLoading ? (
                  <div className="text-xs text-[#7df4ff] animate-pulse py-4 text-center">
                    DOWNLINKING ARTICLE FROM WIKIMEDIA SERVERS...
                  </div>
                ) : (
                  <p className="text-xs text-[#b9cacb] leading-relaxed">
                    {wikiExtract || target.description}
                  </p>
                )}
              </div>
            </>
          )}

          {activeTab === 'DISCUSSIONS' && (
            <div className="p-6 bg-[#10131a] border border-[#00f0ff]/30 rounded-lg text-center flex flex-col items-center gap-3 font-mono">
              <div className="p-3 rounded-full bg-[#00f0ff]/10 border border-[#00f0ff]/30 text-[#00f0ff]">
                <span className="material-symbols-outlined text-2xl">forum</span>
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#7df4ff] uppercase tracking-wider">
                  MISSION TRANSMISSIONS // {target.name}
                </h4>
                <p className="text-xs text-[#b9cacb]/80 mt-1 max-w-md">
                  Community intelligence and Disqus transmissions for {target.name} are active on the primary landing station.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setTimeout(() => {
                    document.getElementById('landing-disqus-section')?.scrollIntoView({ behavior: 'smooth' });
                  }, 120);
                }}
                className="mt-2 px-4 py-2 bg-[#00f0ff]/20 hover:bg-[#00f0ff]/30 border border-[#00f0ff] text-[#7df4ff] rounded text-xs font-bold transition-colors cursor-pointer flex items-center gap-2"
              >
                <span>OPEN DISQUS COMMS AT LANDING HUB ↓</span>
              </button>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="mt-4 pt-3 border-t border-[#00f0ff]/30 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <a
              href={target.wikiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-[#00f0ff] hover:text-[#7df4ff] text-xs font-bold hover:underline"
            >
              <span className="material-symbols-outlined text-sm" data-icon="open_in_new">
                open_in_new
              </span>
              OPEN FULL WIKIPEDIA ARTICLE
            </a>

            {activeTab === 'DOSSIER' ? (
              <button
                onClick={() => {
                  soundFx.playClick();
                  setActiveTab('DISCUSSIONS');
                }}
                className="flex items-center gap-1 text-[#72ff70] hover:text-[#00f0ff] text-xs font-bold transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">chat_bubble</span>
                <span>OPEN DISCUSSIONS</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  soundFx.playClick();
                  setActiveTab('DOSSIER');
                }}
                className="flex items-center gap-1 text-[#00dbe9] hover:text-[#7df4ff] text-xs font-bold transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">article</span>
                <span>BACK TO DOSSIER</span>
              </button>
            )}
          </div>

          <button
            onClick={() => {
              soundFx.playClick();
              onClose();
            }}
            className="px-4 py-1.5 bg-[#00f0ff] text-[#00363a] font-bold text-xs rounded hover:bg-[#7df4ff] transition-colors cursor-pointer"
          >
            CLOSE ARCHIVE
          </button>
        </div>
      </div>
    </div>
  );
};
