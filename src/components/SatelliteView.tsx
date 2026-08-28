import React, { useState, useEffect } from 'react';
import { soundFx } from '../utils/audio';

export const SatelliteView: React.FC = () => {
  const [issCoords, setIssCoords] = useState({ lat: 24.8, lon: -48.2, alt: 421.4, speed: 27580 });
  const [activeCamera, setActiveCamera] = useState<'NADIR' | 'FORWARD' | 'SOLAR'>('NADIR');

  useEffect(() => {
    // Simulate gentle orbital motion along ISS track
    const interval = setInterval(() => {
      setIssCoords(prev => {
        let newLon = prev.lon + 0.35;
        if (newLon > 180) newLon = -180;
        const newLat = 51.6 * Math.sin((newLon * Math.PI) / 90);
        return {
          ...prev,
          lat: Number(newLat.toFixed(2)),
          lon: Number(newLon.toFixed(2)),
          speed: Math.floor(27570 + Math.random() * 20),
        };
      });
    }, 1200);

    return () => clearInterval(interval);
  }, []);

  const cameras = {
    NADIR: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    FORWARD: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=1200&q=80',
    SOLAR: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=1200&q=80',
  };

  return (
    <div id="satellite-orbital-view" className="flex-1 flex flex-col md:flex-row gap-4 p-4 overflow-y-auto">
      {/* Live Orbit Telemetry Card */}
      <div className="flex-1 border border-[#00f0ff]/30 hud-panel rounded-lg p-5 flex flex-col relative overflow-hidden">
        <div className="scanning-line" />
        
        <div className="flex justify-between items-center border-b border-[#00f0ff]/30 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#72ff70] animate-pulse" />
            <h3 className="font-headline text-lg font-bold text-[#7df4ff] tracking-wider">
              ISS ORBITAL TRACKER // LIVE TELEMETRY
            </h3>
          </div>
          <span className="font-mono text-xs text-[#00f0ff]/70 bg-[#10131a] px-2 py-1 border border-[#00f0ff]/20 rounded">
            SAT_ID: 25544 (ZARYA)
          </span>
        </div>

        {/* Telemetry Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          <div className="bg-[#10131a]/80 p-3 border border-[#00f0ff]/20 rounded">
            <span className="text-[10px] text-[#00f0ff]/60 block font-mono">CURRENT LATITUDE</span>
            <span className="text-sm md:text-base font-mono font-bold text-[#7df4ff]">
              {issCoords.lat >= 0 ? `${issCoords.lat}°N` : `${Math.abs(issCoords.lat)}°S`}
            </span>
          </div>
          <div className="bg-[#10131a]/80 p-3 border border-[#00f0ff]/20 rounded">
            <span className="text-[10px] text-[#00f0ff]/60 block font-mono">CURRENT LONGITUDE</span>
            <span className="text-sm md:text-base font-mono font-bold text-[#7df4ff]">
              {issCoords.lon >= 0 ? `${issCoords.lon}°E` : `${Math.abs(issCoords.lon)}°W`}
            </span>
          </div>
          <div className="bg-[#10131a]/80 p-3 border border-[#00f0ff]/20 rounded">
            <span className="text-[10px] text-[#00f0ff]/60 block font-mono">ORBITAL ALTITUDE</span>
            <span className="text-sm md:text-base font-mono font-bold text-[#72ff70]">
              {issCoords.alt} KM
            </span>
          </div>
          <div className="bg-[#10131a]/80 p-3 border border-[#00f0ff]/20 rounded">
            <span className="text-[10px] text-[#00f0ff]/60 block font-mono">ORBITAL VELOCITY</span>
            <span className="text-sm md:text-base font-mono font-bold text-[#f5d9ff]">
              {issCoords.speed.toLocaleString()} KM/H
            </span>
          </div>
        </div>

        {/* Camera Feed Viewport */}
        <div className="flex-1 min-h-[260px] border border-[#00f0ff]/40 bg-[#05070A] relative rounded overflow-hidden flex flex-col">
          <div className="absolute top-2 left-2 z-20 flex gap-2">
            <span className="font-mono text-[10px] bg-[#10131a]/85 border border-[#00f0ff]/30 text-[#7df4ff] px-2 py-0.5 rounded">
              CAM_FEED: {activeCamera}
            </span>
            <span className="font-mono text-[10px] bg-[#FF0055]/20 border border-[#FF0055] text-[#FF0055] px-1.5 py-0.5 rounded font-bold animate-pulse">
              ● LIVE
            </span>
          </div>

          <img
            src={cameras[activeCamera]}
            alt="Space Station Earth View"
            className="w-full h-full object-cover opacity-90"
          />

          {/* Camera switcher buttons */}
          <div className="absolute bottom-2 left-2 z-20 flex gap-1.5 bg-[#10131a]/90 p-1 border border-[#00f0ff]/30 rounded">
            {(['NADIR', 'FORWARD', 'SOLAR'] as const).map(cam => (
              <button
                key={cam}
                onClick={() => {
                  soundFx.playClick();
                  setActiveCamera(cam);
                }}
                className={`px-2 py-1 text-[10px] font-mono font-bold rounded transition-colors ${
                  activeCamera === cam
                    ? 'bg-[#00f0ff] text-[#00363a]'
                    : 'text-[#b9cacb] hover:text-[#7df4ff]'
                }`}
              >
                {cam}
              </button>
            ))}
          </div>

          {/* Viewfinder crosshairs */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="w-36 h-36 border border-[#00f0ff]/20 rounded-full flex items-center justify-center">
              <div className="w-full h-[1px] bg-[#00f0ff]/20 absolute" />
              <div className="h-full w-[1px] bg-[#00f0ff]/20 absolute" />
            </div>
          </div>
        </div>
      </div>

      {/* Orbital Pass Schedule / Kid Space Facts */}
      <div className="w-full md:w-80 lg:w-96 flex flex-col gap-4">
        <div className="border border-[#00f0ff]/30 hud-panel rounded-lg p-4">
          <h4 className="font-headline text-sm font-bold text-[#7df4ff] tracking-wider mb-2 border-b border-[#00f0ff]/20 pb-2">
            MISSION ORBITAL FACTS
          </h4>
          <div className="space-y-2.5 text-xs text-[#b9cacb] font-mono leading-relaxed">
            <div className="p-2 bg-[#10131a] border border-[#00f0ff]/20 rounded">
              <strong className="text-[#00f0ff] block mb-0.5">16 SUNRISES A DAY!</strong>
              Because the space station orbits Earth every 90 minutes, astronauts see 16 sunrises and 16 sunsets every single 24 hours!
            </div>
            <div className="p-2 bg-[#10131a] border border-[#00f0ff]/20 rounded">
              <strong className="text-[#72ff70] block mb-0.5">SPEED COMPARISON:</strong>
              Moving at 7.66 kilometers per second, the ISS travels from New York to London in about 12 minutes!
            </div>
            <div className="p-2 bg-[#10131a] border border-[#00f0ff]/20 rounded">
              <strong className="text-[#f5d9ff] block mb-0.5">SIZE OF A SOCCER FIELD:</strong>
              The International Space Station weighs over 400,000 kg and stretches as wide as an entire American football or soccer stadium.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
