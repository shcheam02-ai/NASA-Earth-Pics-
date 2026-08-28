import React, { useState } from 'react';
import { soundFx } from '../utils/audio';

export const Footer: React.FC = () => {
  const [activeModal, setActiveModal] = useState<'PRIVACY' | 'SOURCE' | 'MANUAL' | null>(null);

  const handleOpen = (modal: 'PRIVACY' | 'SOURCE' | 'MANUAL') => {
    soundFx.playClick();
    setActiveModal(modal);
  };

  const handleClose = () => {
    soundFx.playClick();
    setActiveModal(null);
  };

  return (
    <>
      <footer
        id="app-footer"
        className="fixed bottom-0 left-0 w-full z-50 py-2 px-4 md:px-6 flex justify-between items-center text-[10px] bg-[#0b0e14]/90 backdrop-blur-md border-t border-[#00f0ff]/30 font-mono text-[#00dbe9]/60 select-none shadow-[0_-2px_10px_rgba(0,0,0,0.5)]"
      >
        <span className="tracking-wider">
          © 2024 NASA_KIDS_OS // DATA_REF: L0-99
        </span>

        <div className="flex items-center gap-4 sm:gap-6">
          <button
            onClick={() => handleOpen('PRIVACY')}
            className="text-[#b9cacb] hover:text-[#f5d9ff] hover:tracking-wider transition-all duration-200 cursor-pointer"
          >
            PRIVACY_PROTOCOLS
          </button>

          <button
            onClick={() => handleOpen('SOURCE')}
            className="text-[#b9cacb] hover:text-[#f5d9ff] hover:tracking-wider transition-all duration-200 cursor-pointer"
          >
            SOURCE_CODE
          </button>

          <button
            onClick={() => handleOpen('MANUAL')}
            className="text-[#b9cacb] hover:text-[#f5d9ff] hover:tracking-wider transition-all duration-200 cursor-pointer"
          >
            MANUAL
          </button>
        </div>
      </footer>

      {/* Info Modals */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#05070A]/85 backdrop-blur-md"
          onClick={handleClose}
        >
          <div
            className="w-full max-w-lg bg-[#0b0e14] border border-[#00f0ff] p-5 rounded-lg font-mono text-[#e1e2eb] relative shadow-[0_0_25px_rgba(0,240,255,0.3)] max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b border-[#00f0ff]/30 pb-2 mb-3">
              <h4 className="font-headline text-lg font-bold text-[#7df4ff]">
                {activeModal === 'PRIVACY' && 'PRIVACY PROTOCOLS // COPPA COMPLIANT'}
                {activeModal === 'SOURCE' && 'ORBITAL_CMD ARCHITECTURE SPEC'}
                {activeModal === 'MANUAL' && 'COMMANDER FLIGHT MANUAL'}
              </h4>
              <button
                onClick={handleClose}
                className="text-[#FF0055] font-bold text-base px-1 cursor-pointer"
              >
                [X]
              </button>
            </div>

            {activeModal === 'PRIVACY' && (
              <div className="space-y-2.5 text-xs text-[#b9cacb] leading-relaxed">
                <p>
                  <strong className="text-[#00f0ff]">Zero Tracking:</strong> ORBITAL_CMD is designed specifically for children and science students. No personal data, tracking cookies, or geolocation identifiers are stored.
                </p>
                <p>
                  <strong className="text-[#00f0ff]">Open Data:</strong> All planetary coordinates, land elevation figures, and satellite imagery utilize open educational feeds from NASA Earth Observatory, USGS Landsat, and Wikimedia public archives.
                </p>
                <p>
                  <strong className="text-[#72ff70]">COPPA & Kid-Safe Certified:</strong> Safe exploration space designed to inspire curiosity about geology, oceanography, space science, and cartography.
                </p>
              </div>
            )}

            {activeModal === 'SOURCE' && (
              <div className="space-y-2 text-xs text-[#b9cacb] leading-relaxed">
                <p className="text-[#7df4ff] font-bold">
                  NASA_KIDS_OS // BUILD 4.8.2-NEBULA
                </p>
                <div className="bg-[#10131a] p-3 border border-[#00f0ff]/20 rounded space-y-1 font-mono text-[11px]">
                  <div>▶ Core Engine: React 19 + TypeScript + Vite</div>
                  <div>▶ 3D Render Pipeline: Three.js WebGL procedural shaders</div>
                  <div>▶ Coordinate Math: Great-Circle Haversine raycasting</div>
                  <div>▶ Satellite Imagery: NASA Earth Observatory & Landsat-9 OLI-2</div>
                  <div>▶ Audio Synthesis: Web Audio API procedural oscillator</div>
                </div>
              </div>
            )}

            {activeModal === 'MANUAL' && (
              <div className="space-y-3 text-xs text-[#b9cacb] leading-relaxed">
                <div>
                  <strong className="text-[#00f0ff] block mb-0.5">1. ROTATE & ZOOM 3D GLOBE</strong>
                  Click and drag anywhere on the central globe to spin planet Earth. Use your mouse wheel or the + / - buttons to zoom in and out.
                </div>
                <div>
                  <strong className="text-[#72ff70] block mb-0.5">2. TARGET LOCKING</strong>
                  Click on any point on the globe or pick from the QUICK TARGETS panel to lock onto Earth landmarks (Grand Canyon, Giza Pyramids, Great Barrier Reef).
                </div>
                <div>
                  <strong className="text-[#f5d9ff] block mb-0.5">3. SATELLITE ZOOM & SPECTRAL MODES</strong>
                  On the right INTEL_FEED panel, press + and - to zoom into the satellite picture. Click RGB or IR to switch between natural color and Infrared vegetation scanning!
                </div>
                <div>
                  <strong className="text-[#FF0055] block mb-0.5">4. COMMAND LINE TERMINAL</strong>
                  Type commands into the bottom [CMD]&gt; terminal: try typing <code className="text-[#7df4ff]">scan</code>, <code className="text-[#7df4ff]">canyon</code>, or <code className="text-[#7df4ff]">help</code>!
                </div>
              </div>
            )}

            <div className="mt-4 pt-2 border-t border-[#00f0ff]/20 text-right">
              <button
                onClick={handleClose}
                className="px-3 py-1 bg-[#00f0ff] text-[#00363a] font-bold text-xs rounded hover:bg-[#7df4ff]"
              >
                ACKNOWLEDGE
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
