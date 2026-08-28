import React from 'react';
import { SideTab } from '../types';
import { soundFx } from '../utils/audio';

interface SideNavBarProps {
  activeTab: SideTab;
  onTabChange: (tab: SideTab) => void;
  onInitiateScan: () => void;
  currentSector?: string;
  onSectorChange?: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const SideNavBar: React.FC<SideNavBarProps> = ({
  activeTab,
  onTabChange,
  onInitiateScan,
  currentSector = 'SECTOR_07',
  onSectorChange,
  isCollapsed = false,
  onToggleCollapse,
}) => {
  const commanderAvatarUrl =
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBIsWe1opd0ccYJgE0Pon9sWjrtQEf7MeNycInFz6wl2qnz9Fg98Dq5GecrsyJHKy0IKFh7Jvf7j8eZrqkiawVYVPimj09dH8eATrcOHAOmewlKu-skGdBwkBePoMoU42MVwTWyOnPdyHr7BLTCRFDe00tu-EM_bzX-is0t3wafG8Th0cfx5IHIcpz7GF_xuU6Eck7ui7kYSJtlD3q4C3zlaBQ9zNFUjTz-vni94hnmhhs8209lTLetJQ';

  return (
    <aside
      id="side-navbar"
      className={`fixed left-0 top-16 h-[calc(100vh-64px)] z-40 flex flex-col p-2.5 md:p-3.5 bg-[#0b0e14]/90 backdrop-blur-xl border-r border-[#00f0ff]/30 select-none transition-all duration-300 ${
        isCollapsed ? 'w-16' : 'w-16 md:w-56 lg:w-60'
      }`}
    >
      {/* Commander Profile Card */}
      <div className="flex flex-col items-center mb-4 pb-3 border-b border-[#00f0ff]/30 w-full text-center">
        <div className={`rounded-full border-2 border-[#00dbe9] overflow-hidden mb-1.5 glow-sm shadow-[0_0_12px_rgba(0,240,255,0.4)] transition-all ${
          isCollapsed ? 'w-10 h-10' : 'w-12 h-12 md:w-14 md:h-14'
        }`}>
          <img
            className="w-full h-full object-cover"
            src={commanderAvatarUrl}
            alt="Commander Profile"
          />
        </div>
        {!isCollapsed && (
          <>
            <h2 className="hidden md:block font-headline text-sm md:text-base font-bold text-[#7df4ff] tracking-wider">
              CMD_CENTER
            </h2>
            <button
              onClick={onSectorChange}
              className="hidden md:block font-mono text-[10px] text-[#00dbe9]/70 hover:text-[#00f0ff] tracking-widest transition-colors cursor-pointer"
            >
              {currentSector}
            </button>
          </>
        )}
        {isCollapsed && (
          <span className="font-mono text-[9px] text-[#00dbe9]/70 tracking-tighter">
            {currentSector.replace('SECTOR_', 'S-')}
          </span>
        )}
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 flex flex-col gap-2">
        {/* DASHBOARD */}
        <button
          onClick={() => {
            soundFx.playClick();
            onTabChange('DASHBOARD');
          }}
          title="Missions Dashboard"
          className={`rounded-lg font-bold flex items-center gap-3 p-2.5 transition-all text-left cursor-pointer ${
            activeTab === 'DASHBOARD'
              ? 'bg-[#00f0ff] text-[#00363a] shadow-[0_0_15px_rgba(0,240,255,0.4)] -skew-x-1'
              : 'text-[#b9cacb] hover:bg-[#32353c]/40 hover:text-[#7df4ff]'
          } ${isCollapsed ? 'justify-center' : ''}`}
        >
          <span className="material-symbols-outlined text-xl" data-icon="dashboard">
            dashboard
          </span>
          {!isCollapsed && (
            <span className="hidden md:block font-mono text-xs tracking-wider truncate">
              DASHBOARD
            </span>
          )}
        </button>

        {/* LIVE FEED */}
        <button
          onClick={() => {
            soundFx.playClick();
            onTabChange('LIVE_FEED');
          }}
          title="Satellite Live Feed"
          className={`rounded-lg font-bold flex items-center gap-3 p-2.5 transition-all text-left cursor-pointer ${
            activeTab === 'LIVE_FEED'
              ? 'bg-[#00f0ff] text-[#00363a] shadow-[0_0_15px_rgba(0,240,255,0.4)] -skew-x-1'
              : 'text-[#b9cacb] hover:bg-[#32353c]/40 hover:text-[#7df4ff]'
          } ${isCollapsed ? 'justify-center' : ''}`}
        >
          <span className="material-symbols-outlined text-xl" data-icon="satellite_alt">
            satellite_alt
          </span>
          {!isCollapsed && (
            <span className="hidden md:block font-mono text-xs tracking-wider truncate">
              LIVE_FEED
            </span>
          )}
        </button>

        {/* TARGETS */}
        <button
          onClick={() => {
            soundFx.playClick();
            onTabChange('TARGETS');
          }}
          title="Orbital Target Archive"
          className={`rounded-lg font-bold flex items-center gap-3 p-2.5 transition-all text-left cursor-pointer ${
            activeTab === 'TARGETS'
              ? 'bg-[#00f0ff] text-[#00363a] shadow-[0_0_15px_rgba(0,240,255,0.4)] -skew-x-1'
              : 'text-[#b9cacb] hover:bg-[#32353c]/40 hover:text-[#7df4ff]'
          } ${isCollapsed ? 'justify-center' : ''}`}
        >
          <span className="material-symbols-outlined text-xl" data-icon="my_location">
            my_location
          </span>
          {!isCollapsed && (
            <span className="hidden md:block font-mono text-xs tracking-wider truncate">
              TARGETS
            </span>
          )}
        </button>

        {/* COORDS */}
        <button
          onClick={() => {
            soundFx.playClick();
            onTabChange('COORDS');
          }}
          title="Manual Coordinate Entry"
          className={`rounded-lg font-bold flex items-center gap-3 p-2.5 transition-all text-left cursor-pointer ${
            activeTab === 'COORDS'
              ? 'bg-[#00f0ff] text-[#00363a] shadow-[0_0_15px_rgba(0,240,255,0.4)] -skew-x-1'
              : 'text-[#b9cacb] hover:bg-[#32353c]/40 hover:text-[#7df4ff]'
          } ${isCollapsed ? 'justify-center' : ''}`}
        >
          <span className="material-symbols-outlined text-xl" data-icon="grid_4x4">
            grid_4x4
          </span>
          {!isCollapsed && (
            <span className="hidden md:block font-mono text-xs tracking-wider truncate">
              COORDS
            </span>
          )}
        </button>
      </nav>

      {/* INITIATE SCAN Button */}
      <button
        onClick={() => {
          soundFx.playScanSweep();
          onInitiateScan();
        }}
        title="Initiate Orbital Radar Sweep"
        className="mt-auto border border-[#00f0ff] text-[#7df4ff] hover:bg-[#00f0ff] hover:text-[#00363a] font-mono text-xs font-bold tracking-widest py-2.5 rounded-sm glitch-hover transition-all cursor-pointer shadow-[0_0_10px_rgba(0,240,255,0.25)] flex items-center justify-center gap-1.5"
      >
        <span className="material-symbols-outlined text-sm" data-icon="radar">
          radar
        </span>
        {!isCollapsed && <span className="hidden md:block truncate">INITIATE_SCAN</span>}
      </button>

      {/* Collapse / Expand Toggle Button on desktop */}
      {onToggleCollapse && (
        <button
          onClick={() => {
            soundFx.playClick();
            onToggleCollapse();
          }}
          title={isCollapsed ? "Expand Navigation Sidebar" : "Collapse Navigation Sidebar"}
          className="mt-2 hidden md:flex items-center justify-center gap-1 py-1.5 text-[#00f0ff]/70 hover:text-[#7df4ff] hover:bg-[#00f0ff]/10 border border-[#00f0ff]/20 rounded font-mono text-[10px] tracking-wider transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-base">
            {isCollapsed ? 'chevron_right' : 'chevron_left'}
          </span>
          {!isCollapsed && <span>COLLAPSE</span>}
        </button>
      )}
    </aside>
  );
};
