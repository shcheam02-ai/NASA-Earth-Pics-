import React from 'react';
import { TargetLocation } from '../types';
import { soundFx } from '../utils/audio';

interface QuickTargetsProps {
  targets: TargetLocation[];
  selectedTarget: TargetLocation | null;
  onSelectTarget: (target: TargetLocation) => void;
}

export const QuickTargets: React.FC<QuickTargetsProps> = ({
  targets,
  selectedTarget,
  onSelectTarget,
}) => {
  const getCategoryIcon = (target: TargetLocation) => {
    switch (target.category) {
      case 'WATER':
        return {
          icon: 'water',
          color: 'text-[#72ff70]', // Neon green
        };
      case 'WONDER':
        return {
          icon: 'change_history',
          color: 'text-[#FF0055]', // Hazard magenta
        };
      case 'SPACE':
        return {
          icon: 'rocket_launch',
          color: 'text-[#00f0ff]', // Electric cyan
        };
      case 'GEOLOGY':
      default:
        return {
          icon: 'landscape',
          color: 'text-[#f5d9ff]', // Cyber purple
        };
    }
  };

  return (
    <div id="quick-targets-panel" className="border border-[#00f0ff]/30 hud-panel rounded-lg p-3.5 flex-shrink-0">
      <div className="flex justify-between items-center mb-3 border-b border-[#00f0ff]/20 pb-2">
        <h3 className="font-headline text-[15px] font-bold text-[#7df4ff] tracking-widest flex items-center gap-2">
          QUICK TARGETS
        </h3>
        <span className="material-symbols-outlined text-[#00f0ff]/50 text-sm" data-icon="gps_fixed">
          gps_fixed
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        {targets.slice(0, 5).map((target) => {
          const isSelected = selectedTarget?.id === target.id;
          const { icon, color } = getCategoryIcon(target);

          return (
            <button
              key={target.id}
              onClick={() => {
                soundFx.playTargetLock();
                onSelectTarget(target);
              }}
              className={`flex items-center gap-2.5 p-2 border transition-all text-left group cursor-pointer ${
                isSelected
                  ? 'border-[#00f0ff] bg-[#00f0ff]/15 shadow-[0_0_10px_rgba(0,240,255,0.3)]'
                  : 'border-[#00f0ff]/20 hover:border-[#7df4ff] bg-[#10131a]/40 hover:bg-[#10131a]/70'
              }`}
            >
              <span className={`material-symbols-outlined text-sm ${color} group-hover:scale-110 transition-transform shrink-0`} data-icon={icon}>
                {icon}
              </span>
              <div className="flex flex-col min-w-0 flex-1">
                <span className={`font-mono text-[11px] font-bold tracking-wider uppercase truncate transition-colors ${
                  isSelected ? 'text-[#7df4ff]' : 'text-[#b9cacb] group-hover:text-[#7df4ff]'
                }`}>
                  {target.name}
                </span>
                <span className="font-mono text-[9px] text-[#00f0ff]/50 truncate">
                  {target.formattedCoords}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
