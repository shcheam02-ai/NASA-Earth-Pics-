import React from 'react';
import { TargetLocation } from '../types';
import { soundFx } from '../utils/audio';

interface RecordsViewProps {
  scannedTargets: TargetLocation[];
  onJumpToTarget: (target: TargetLocation) => void;
}

export const RecordsView: React.FC<RecordsViewProps> = ({
  scannedTargets,
  onJumpToTarget,
}) => {
  const badges = [
    {
      id: 'first-scan',
      name: 'ORBITAL PILOT',
      desc: 'Initiated first telemetry scan from Sector 07',
      icon: 'rocket_launch',
      unlocked: scannedTargets.length > 0,
      color: 'text-[#00f0ff]',
    },
    {
      id: 'canyon',
      name: 'GEOLOGY COMMANDER',
      desc: 'Scanned the Grand Canyon strata from orbit',
      icon: 'landscape',
      unlocked: scannedTargets.some(t => t.id === 'grand-canyon'),
      color: 'text-[#f5d9ff]',
    },
    {
      id: 'reef',
      name: 'OCEAN SENTINEL',
      desc: 'Detected Great Barrier Reef coral lagoons',
      icon: 'water',
      unlocked: scannedTargets.some(t => t.id === 'great-barrier-reef'),
      color: 'text-[#72ff70]',
    },
    {
      id: 'pyramids',
      name: 'SPACE ARCHAEOLOGIST',
      desc: 'Located Giza Pyramids aligned to true north',
      icon: 'change_history',
      unlocked: scannedTargets.some(t => t.id === 'giza-pyramids'),
      color: 'text-[#FF0055]',
    },
    {
      id: 'five-scans',
      name: 'MASTER CARTOGRAPHER',
      desc: 'Discovered 3 or more Earth geological wonders',
      icon: 'military_tech',
      unlocked: scannedTargets.length >= 3,
      color: 'text-[#7df4ff]',
    },
  ];

  return (
    <div id="records-view" className="flex-1 flex flex-col md:flex-row gap-4 p-4 overflow-y-auto">
      {/* Badges & Achievements */}
      <div className="flex-1 border border-[#00f0ff]/30 hud-panel rounded-lg p-5 flex flex-col">
        <div className="flex justify-between items-center border-b border-[#00f0ff]/30 pb-3 mb-4">
          <h3 className="font-headline text-lg font-bold text-[#7df4ff] tracking-wider">
            COMMANDER BADGES // EXPLORATION LOG
          </h3>
          <span className="font-mono text-xs text-[#72ff70]">
            UNLOCKED: {badges.filter(b => b.unlocked).length} / {badges.length}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`p-3 border rounded flex items-center gap-3 transition-all ${
                b.unlocked
                  ? 'border-[#00f0ff]/40 bg-[#10131a]/80 shadow-[0_0_10px_rgba(0,240,255,0.15)]'
                  : 'border-[#32353c]/50 bg-[#05070A]/50 opacity-45'
              }`}
            >
              <div className={`p-2 rounded-full border border-current ${b.color}`}>
                <span className="material-symbols-outlined text-xl block" data-icon={b.icon}>
                  {b.icon}
                </span>
              </div>
              <div className="flex-1">
                <h4 className={`font-mono text-xs font-bold ${b.unlocked ? b.color : 'text-[#b9cacb]'}`}>
                  {b.name}
                </h4>
                <p className="font-mono text-[10px] text-[#b9cacb] leading-tight mt-0.5">
                  {b.desc}
                </p>
              </div>
              {b.unlocked && (
                <span className="text-[10px] font-mono text-[#72ff70] font-bold">
                  ✓
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Telemetry Session History */}
        <h4 className="font-headline text-sm font-bold text-[#7df4ff] mb-2">
          SURVEYED TARGETS THIS SESSION
        </h4>
        {scannedTargets.length === 0 ? (
          <div className="text-xs font-mono text-[#b9cacb] py-6 text-center border border-dashed border-[#00f0ff]/20 rounded">
            NO ORBITAL TARGETS LOGGED YET. RETURN TO MISSIONS AND CLICK ON THE GLOBE TO BEGIN RECORDING!
          </div>
        ) : (
          <div className="space-y-2 overflow-y-auto max-h-60">
            {scannedTargets.map((t, idx) => (
              <div
                key={`${t.id}-${idx}`}
                className="flex items-center justify-between p-2 bg-[#10131a] border border-[#00f0ff]/20 rounded text-xs font-mono"
              >
                <div className="flex items-center gap-2">
                  <span className="text-[#00f0ff]">#{idx + 1}</span>
                  <span className="text-[#7df4ff] font-bold">{t.name}</span>
                  <span className="text-[#00f0ff]/50">({t.formattedCoords})</span>
                </div>
                <button
                  onClick={() => {
                    soundFx.playTargetLock();
                    onJumpToTarget(t);
                  }}
                  className="px-2.5 py-1 bg-[#00f0ff]/20 text-[#7df4ff] border border-[#00f0ff]/40 rounded text-[10px] hover:bg-[#00f0ff] hover:text-[#00363a] transition-colors"
                >
                  ORBIT TO
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
