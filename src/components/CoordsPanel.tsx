import React, { useState } from 'react';
import { soundFx } from '../utils/audio';

interface CoordsPanelProps {
  currentLat: number;
  currentLon: number;
  onApplyCoords: (lat: number, lon: number) => void;
  onClose: () => void;
}

export const CoordsPanel: React.FC<CoordsPanelProps> = ({
  currentLat,
  currentLon,
  onApplyCoords,
  onClose,
}) => {
  const [lat, setLat] = useState(currentLat);
  const [lon, setLon] = useState(currentLon);

  const presets = [
    { label: 'EQUATOR / ATLANTIC', lat: 0, lon: -25 },
    { label: 'NORTH POLE / ARCTIC', lat: 85, lon: 0 },
    { label: 'MARIANA TRENCH', lat: 11.35, lon: 142.20 },
    { label: 'BERMUDA TRIANGLE', lat: 25.0, lon: -71.0 },
    { label: 'PRIME MERIDIAN / GREENWICH', lat: 51.48, lon: 0.0 },
  ];

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    soundFx.playTargetLock();
    onApplyCoords(Number(lat), Number(lon));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#05070A]/80 backdrop-blur-md">
      <div className="w-full max-w-md bg-[#0b0e14] border-2 border-[#00f0ff] p-5 rounded-lg font-mono text-[#e1e2eb] shadow-[0_0_25px_rgba(0,240,255,0.3)]">
        <div className="flex justify-between items-center border-b border-[#00f0ff]/30 pb-3 mb-4">
          <h3 className="font-headline text-lg font-bold text-[#7df4ff]">
            COORDINATE TELEMETRY ENTRY
          </h3>
          <button onClick={onClose} className="text-[#FF0055] font-bold text-base cursor-pointer">
            [X]
          </button>
        </div>

        <form onSubmit={handleApply} className="space-y-4">
          {/* Latitude Slider & Input */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-[#00f0ff]">LATITUDE (-90° to +90°)</span>
              <span className="text-[#7df4ff] font-bold">{lat >= 0 ? `${lat.toFixed(2)}°N` : `${Math.abs(lat).toFixed(2)}°S`}</span>
            </div>
            <input
              type="range"
              min={-90}
              max={90}
              step={0.1}
              value={lat}
              onChange={(e) => setLat(parseFloat(e.target.value))}
              className="w-full accent-[#00f0ff] cursor-pointer"
            />
          </div>

          {/* Longitude Slider & Input */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-[#00f0ff]">LONGITUDE (-180° to +180°)</span>
              <span className="text-[#7df4ff] font-bold">{lon >= 0 ? `${lon.toFixed(2)}°E` : `${Math.abs(lon).toFixed(2)}°W`}</span>
            </div>
            <input
              type="range"
              min={-180}
              max={180}
              step={0.1}
              value={lon}
              onChange={(e) => setLon(parseFloat(e.target.value))}
              className="w-full accent-[#00f0ff] cursor-pointer"
            />
          </div>

          {/* Quick Preset Coordinates */}
          <div>
            <span className="text-[10px] text-[#00f0ff]/60 block mb-1.5 uppercase">
              ORBITAL PRESETS:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {presets.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setLat(p.lat);
                    setLon(p.lon);
                    soundFx.playClick();
                  }}
                  className="text-[10px] border border-[#00f0ff]/30 px-2 py-1 bg-[#10131a] hover:border-[#00f0ff] hover:text-[#7df4ff] rounded transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-2.5 bg-[#00f0ff] text-[#00363a] font-bold text-xs tracking-widest uppercase rounded glitch-hover shadow-[0_0_10px_rgba(0,240,255,0.4)] cursor-pointer"
            >
              LOCK COORDINATES & ROTATE GLOBE
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
