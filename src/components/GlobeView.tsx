import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { TargetLocation } from '../types';
import { latLonToVector3, vector3ToLatLon, formatCoordinates } from '../utils/geo';
import { soundFx } from '../utils/audio';

interface GlobeViewProps {
  selectedTarget: TargetLocation | null;
  onSelectCoordinates: (lat: number, lon: number) => void;
  isScanning: boolean;
  onInitiateScan: () => void;
  allTargets: TargetLocation[];
}

export const GlobeView: React.FC<GlobeViewProps> = ({
  selectedTarget,
  onSelectCoordinates,
  isScanning,
  onInitiateScan,
  allTargets,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const earthGroupRef = useRef<THREE.Group | null>(null);
  const markerGroupRef = useRef<THREE.Group | null>(null);
  const targetBeaconRef = useRef<THREE.Mesh | null>(null);
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseRef = useRef(new THREE.Vector2());
  const isDraggingRef = useRef(false);
  const previousMousePosRef = useRef({ x: 0, y: 0 });
  const autoRotateRef = useRef(true);
  const animationFrameIdRef = useRef<number | null>(null);

  const [hoveredCoords, setHoveredCoords] = useState<string | null>(null);
  const [globeMode, setGlobeMode] = useState<'CYBER_HOLO' | 'GRID_BLUE' | 'SATELLITE'>('CYBER_HOLO');
  const [autoRotate, setAutoRotate] = useState(true);

  // Generate procedural canvas texture for earth continents & tech grid
  const createProceduralEarthTexture = useCallback((mode: 'CYBER_HOLO' | 'GRID_BLUE' | 'SATELLITE') => {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    if (!ctx) return new THREE.Texture();

    // Background space void
    ctx.fillStyle = mode === 'SATELLITE' ? '#040b17' : '#03070d';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw latitude / longitude grid lines
    ctx.strokeStyle = mode === 'CYBER_HOLO' ? 'rgba(0, 240, 255, 0.22)' : 'rgba(0, 160, 255, 0.18)';
    ctx.lineWidth = 1;

    // Latitudes
    for (let lat = -80; lat <= 80; lat += 20) {
      const y = ((90 - lat) / 180) * canvas.height;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Longitudes
    for (let lon = -180; lon <= 180; lon += 30) {
      const x = ((lon + 180) / 360) * canvas.width;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }

    // Equator highlight
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();

    // Major Continents & Landmasses approximation using procedural polygon paths
    // Scale helper: lon [-180, 180] -> [0, 2048], lat [90, -90] -> [0, 1024]
    const toCanvasX = (lon: number) => ((lon + 180) / 360) * canvas.width;
    const toCanvasY = (lat: number) => ((90 - lat) / 180) * canvas.height;

    const landColor = mode === 'CYBER_HOLO' 
      ? 'rgba(0, 240, 255, 0.28)' 
      : mode === 'SATELLITE' 
      ? 'rgba(20, 120, 80, 0.4)' 
      : 'rgba(0, 180, 255, 0.35)';

    const landStroke = mode === 'CYBER_HOLO' ? '#00f0ff' : '#7df4ff';

    ctx.fillStyle = landColor;
    ctx.strokeStyle = landStroke;
    ctx.lineWidth = 1.5;

    const landPolygons = [
      // North America
      [[-168, 65], [-140, 70], [-100, 75], [-60, 78], [-60, 48], [-80, 25], [-105, 20], [-118, 32], [-125, 49], [-160, 58]],
      // South America
      [[-80, 10], [-50, -5], [-35, -5], [-40, -22], [-55, -35], [-70, -55], [-75, -45], [-70, -20], [-80, -2]],
      // Eurasia
      [[-10, 36], [0, 50], [20, 70], [60, 75], [100, 78], [170, 65], [140, 40], [120, 22], [100, 15], [80, 10], [50, 25], [35, 30], [25, 40], [-5, 43]],
      // Africa
      [[-18, 15], [10, 37], [32, 32], [50, 12], [42, -10], [30, -32], [18, -34], [12, -15], [5, 5], [-15, 10]],
      // Australia
      [[114, -22], [135, -12], [150, -22], [152, -38], [130, -32], [115, -34]],
      // Antarctica
      [[-180, -78], [180, -78], [180, -90], [-180, -90]]
    ];

    landPolygons.forEach(poly => {
      ctx.beginPath();
      poly.forEach(([lon, lat], idx) => {
        const x = toCanvasX(lon);
        const y = toCanvasY(lat);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Draw dot matrix interior pattern on continents for high-tech look
      ctx.fillStyle = mode === 'CYBER_HOLO' ? 'rgba(0, 240, 255, 0.45)' : 'rgba(255, 255, 255, 0.35)';
      for (let i = 0; i < poly.length - 1; i++) {
        const [l1, t1] = poly[i];
        const [l2, t2] = poly[i + 1];
        const midX = toCanvasX((l1 + l2) / 2);
        const midY = toCanvasY((t1 + t2) / 2);
        ctx.fillRect(midX - 1.5, midY - 1.5, 3, 3);
      }
    });

    // Hex / Tech markings
    ctx.font = '16px monospace';
    ctx.fillStyle = 'rgba(0, 240, 255, 0.3)';
    ctx.fillText('SYS.EARTH_V3 // ORBITAL', 50, 50);
    ctx.fillText('SECTOR: 07 // QUAD: 4', canvas.width - 250, 50);

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    return texture;
  }, []);

  // Update target beacon position when selectedTarget changes
  useEffect(() => {
    if (!earthGroupRef.current || !selectedTarget) return;

    // Remove old beacon if present
    if (targetBeaconRef.current) {
      earthGroupRef.current.remove(targetBeaconRef.current);
      targetBeaconRef.current.geometry.dispose();
      targetBeaconRef.current = null;
    }

    const radius = 1.0;
    const [x, y, z] = latLonToVector3(selectedTarget.lat, selectedTarget.lon, radius);

    // Create glowing cyan target marker mesh
    const markerGeom = new THREE.RingGeometry(0.025, 0.05, 24);
    const markerMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    const beacon = new THREE.Mesh(markerGeom, markerMat);
    beacon.position.set(x, y, z);
    beacon.lookAt(x * 2, y * 2, z * 2); // face outwards

    // Add pulse ring
    const outerRingGeom = new THREE.RingGeometry(0.06, 0.08, 24);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: 0xff0055,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
    });
    const outerRing = new THREE.Mesh(outerRingGeom, outerRingMat);
    beacon.add(outerRing);

    earthGroupRef.current.add(beacon);
    targetBeaconRef.current = beacon;

    // Smoothly orient earthGroup to point target toward camera (+Z axis)
    // Desired rotation:
    const targetPhi = (90 - selectedTarget.lat) * (Math.PI / 180);
    const targetTheta = (selectedTarget.lon + 180) * (Math.PI / 180);
    const targetRotY = -targetTheta + Math.PI / 2;
    const targetRotX = targetPhi - Math.PI / 2;

    // Rotate earthGroup smoothly
    const startRotX = earthGroupRef.current.rotation.x;
    const startRotY = earthGroupRef.current.rotation.y;
    const startTime = performance.now();
    const duration = 800; // ms

    const animateRotation = (time: number) => {
      if (!earthGroupRef.current) return;
      const elapsed = time - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Ease out cubic
      const ease = 1 - Math.pow(1 - progress, 3);

      earthGroupRef.current.rotation.x = startRotX + (targetRotX - startRotX) * ease;
      earthGroupRef.current.rotation.y = startRotY + (targetRotY - startRotY) * ease;

      if (progress < 1) {
        requestAnimationFrame(animateRotation);
      }
    };
    requestAnimationFrame(animateRotation);
  }, [selectedTarget]);

  // Main Three.js Scene Setup
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 2.45;
    cameraRef.current = camera;

    // WebGL Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.replaceChildren(renderer.domElement);
    rendererRef.current = renderer;

    // Earth Root Group
    const earthGroup = new THREE.Group();
    scene.add(earthGroup);
    earthGroupRef.current = earthGroup;

    // Markers Group
    const markerGroup = new THREE.Group();
    earthGroup.add(markerGroup);
    markerGroupRef.current = markerGroup;

    // 1. Earth Core Sphere with procedural canvas texture
    const earthTexture = createProceduralEarthTexture(globeMode);
    const geometry = new THREE.SphereGeometry(1.0, 64, 64);
    const material = new THREE.MeshStandardMaterial({
      map: earthTexture,
      roughness: 0.5,
      metalness: 0.3,
      emissive: 0x001d24,
      emissiveIntensity: 0.7,
      color: 0xdbfcff,
    });
    const earthMesh = new THREE.Mesh(geometry, material);
    earthGroup.add(earthMesh);

    // 2. Wireframe Hologram Layer
    const wireGeom = new THREE.SphereGeometry(1.008, 36, 18);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      wireframe: true,
      transparent: true,
      opacity: 0.18,
    });
    const wireMesh = new THREE.Mesh(wireGeom, wireMat);
    earthGroup.add(wireMesh);

    // 3. Glowing Atmosphere Outer Shell
    const atmoGeom = new THREE.SphereGeometry(1.06, 64, 64);
    const atmoMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.1,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
    });
    const atmosphere = new THREE.Mesh(atmoGeom, atmoMat);
    scene.add(atmosphere);

    // 4. Subtle Orbital Ring (Satellite Equator)
    const ringGeom = new THREE.RingGeometry(1.22, 1.23, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x00dbe9,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.25,
    });
    const orbitalRing = new THREE.Mesh(ringGeom, ringMat);
    orbitalRing.rotation.x = Math.PI / 2.3;
    scene.add(orbitalRing);

    // 5. Add static pins for all known quick targets
    allTargets.forEach(target => {
      const [x, y, z] = latLonToVector3(target.lat, target.lon, 1.0);
      const dotGeom = new THREE.SphereGeometry(0.015, 12, 12);
      const dotMat = new THREE.MeshBasicMaterial({
        color: target.category === 'WATER' ? 0x72ff70 : target.category === 'WONDER' ? 0xff0055 : 0x00f0ff,
      });
      const dot = new THREE.Mesh(dotGeom, dotMat);
      dot.position.set(x, y, z);
      markerGroup.add(dot);
    });

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x7df4ff, 2.0);
    dirLight1.position.set(5, 3, 5);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xff0055, 0.6);
    dirLight2.position.set(-5, -2, -3);
    scene.add(dirLight2);

    // Drag-to-rotate Event Listeners
    const onMouseDown = (e: MouseEvent) => {
      isDraggingRef.current = true;
      autoRotateRef.current = false;
      previousMousePosRef.current = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      mouseRef.current.set(mouseX, mouseY);

      // Perform raycasting for hover coordinate readout
      if (cameraRef.current && earthGroupRef.current) {
        raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current);
        const intersects = raycasterRef.current.intersectObject(earthMesh);
        if (intersects.length > 0) {
          const point = intersects[0].point;
          // Convert world point back to local sphere coordinates
          const localPoint = earthGroupRef.current.worldToLocal(point.clone());
          const coords = vector3ToLatLon(localPoint.x, localPoint.y, localPoint.z, 1.0);
          setHoveredCoords(formatCoordinates(coords.lat, coords.lon));
        } else {
          setHoveredCoords(null);
        }
      }

      if (isDraggingRef.current && earthGroupRef.current) {
        const deltaX = e.clientX - previousMousePosRef.current.x;
        const deltaY = e.clientY - previousMousePosRef.current.y;

        earthGroupRef.current.rotation.y += deltaX * 0.005;
        earthGroupRef.current.rotation.x += deltaY * 0.005;

        previousMousePosRef.current = { x: e.clientX, y: e.clientY };
      }
    };

    const onMouseUp = () => {
      isDraggingRef.current = false;
    };

    // Click on globe to lock coordinates
    const onClick = (e: MouseEvent) => {
      if (!cameraRef.current || !earthGroupRef.current) return;
      const rect = container.getBoundingClientRect();
      const mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycasterRef.current.setFromCamera(new THREE.Vector2(mouseX, mouseY), cameraRef.current);
      const intersects = raycasterRef.current.intersectObject(earthMesh);

      if (intersects.length > 0) {
        const point = intersects[0].point;
        const localPoint = earthGroupRef.current.worldToLocal(point.clone());
        const coords = vector3ToLatLon(localPoint.x, localPoint.y, localPoint.z, 1.0);
        soundFx.playTargetLock();
        onSelectCoordinates(coords.lat, coords.lon);
      }
    };

    // Scroll to zoom if modifier key is held, otherwise allow natural page scroll down to discussions
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) {
        e.preventDefault();
        if (!cameraRef.current) return;
        cameraRef.current.position.z = Math.max(1.4, Math.min(3.5, cameraRef.current.position.z + e.deltaY * 0.0015));
      }
    };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    container.addEventListener('click', onClick);
    container.addEventListener('wheel', onWheel, { passive: false });

    // Window / Container resize
    const resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        const { width: newW, height: newH } = entry.contentRect;
        if (newW > 0 && newH > 0 && cameraRef.current && rendererRef.current) {
          cameraRef.current.aspect = newW / newH;
          cameraRef.current.updateProjectionMatrix();
          rendererRef.current.setSize(newW, newH);
        }
      }
    });
    resizeObserver.observe(container);

    // Animation Loop
    let pulseTime = 0;
    const animate = () => {
      animationFrameIdRef.current = requestAnimationFrame(animate);

      if (autoRotateRef.current && earthGroupRef.current && !isDraggingRef.current) {
        earthGroupRef.current.rotation.y += 0.0012;
      }

      // Rotate orbital ring slightly
      orbitalRing.rotation.z += 0.0008;

      // Pulse beacon ring if present
      if (targetBeaconRef.current) {
        pulseTime += 0.05;
        const scale = 1 + Math.sin(pulseTime) * 0.15;
        targetBeaconRef.current.scale.set(scale, scale, scale);
      }

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };
    animate();

    return () => {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
      container.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      container.removeEventListener('click', onClick);
      container.removeEventListener('wheel', onWheel);
      resizeObserver.disconnect();

      geometry.dispose();
      material.dispose();
      wireGeom.dispose();
      wireMat.dispose();
      atmoGeom.dispose();
      atmoMat.dispose();
      ringGeom.dispose();
      ringMat.dispose();
      earthTexture.dispose();
      renderer.dispose();
    };
  }, [allTargets, createProceduralEarthTexture, globeMode, onSelectCoordinates]);

  // Handle auto-rotate state toggle
  const toggleAutoRotate = () => {
    const next = !autoRotate;
    setAutoRotate(next);
    autoRotateRef.current = next;
    soundFx.playClick();
  };

  const handleZoom = (delta: number) => {
    if (!cameraRef.current) return;
    cameraRef.current.position.z = Math.max(1.4, Math.min(3.5, cameraRef.current.position.z + delta));
    soundFx.playClick();
  };

  const resetView = () => {
    if (!cameraRef.current || !earthGroupRef.current) return;
    cameraRef.current.position.z = 2.45;
    earthGroupRef.current.rotation.x = 0;
    earthGroupRef.current.rotation.y = 0;
    soundFx.playClick();
  };

  return (
    <div id="globe-viewscreen" className="relative w-full h-full flex-1 flex flex-col overflow-hidden">
      {/* Top Left DATA_REF badge */}
      <div className="absolute top-2 left-2 z-20 flex items-center gap-2">
        <span className="font-mono text-xs text-[#00dbe9] bg-[#10131a]/85 border border-[#00f0ff]/30 px-2 py-0.5 rounded shadow-sm">
          DATA_REF: GLB-3D
        </span>
        <span className="font-mono text-[10px] text-[#72ff70] bg-[#10131a]/85 border border-[#72ff70]/30 px-1.5 py-0.5 rounded hidden sm:inline">
          VIEWPORT: 3/4 WIDE
        </span>
        {hoveredCoords && (
          <span className="font-mono text-xs text-[#7df4ff] bg-[#10131a]/80 px-2 py-0.5 border border-[#00f0ff]/20 rounded">
            CURSOR: {hoveredCoords}
          </span>
        )}
      </div>

      {/* Top Right Globe Control Bar */}
      <div className="absolute top-2 right-2 z-20 flex items-center gap-1.5 bg-[#10131a]/80 border border-[#00f0ff]/20 p-1 rounded-sm backdrop-blur-md">
        <button
          onClick={toggleAutoRotate}
          title={autoRotate ? "Pause auto-rotation" : "Resume auto-rotation"}
          className={`px-2 py-0.5 text-[10px] font-bold tracking-wider rounded transition-colors ${
            autoRotate ? 'bg-[#00f0ff]/20 text-[#7df4ff] border border-[#00f0ff]/40' : 'text-[#b9cacb] hover:text-[#7df4ff]'
          }`}
        >
          {autoRotate ? 'SPIN: ON' : 'SPIN: OFF'}
        </button>

        <button
          onClick={() => setGlobeMode(prev => prev === 'CYBER_HOLO' ? 'SATELLITE' : 'CYBER_HOLO')}
          title="Toggle Globe Hologram / Satellite Texture"
          className="px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#b9cacb] hover:text-[#7df4ff] transition-colors border border-transparent hover:border-[#00f0ff]/30 rounded"
        >
          {globeMode === 'CYBER_HOLO' ? 'MODE: HOLO' : 'MODE: ORBIT'}
        </button>

        <div className="w-[1px] h-3 bg-[#00f0ff]/20 mx-0.5" />

        <button
          onClick={() => handleZoom(-0.3)}
          title="Zoom In"
          className="w-5 h-5 flex items-center justify-center text-xs text-[#7df4ff] hover:bg-[#00f0ff]/20 rounded"
        >
          +
        </button>
        <button
          onClick={() => handleZoom(0.3)}
          title="Zoom Out"
          className="w-5 h-5 flex items-center justify-center text-xs text-[#7df4ff] hover:bg-[#00f0ff]/20 rounded"
        >
          -
        </button>
        <button
          onClick={resetView}
          title="Reset Orbit View"
          className="px-1.5 py-0.5 text-[10px] text-[#b9cacb] hover:text-[#7df4ff] rounded"
        >
          RST
        </button>
      </div>

      {/* Scanning Line Animation */}
      <div className="scanning-line" />

      {/* Three.js canvas container */}
      <div
        ref={mountRef}
        className="w-full h-full flex-1 cursor-grab active:cursor-grabbing"
      />

      {/* Center HUD Reticle Overlay */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        {/* Reticle Circle */}
        <div className="w-56 h-56 md:w-64 md:h-64 border border-[#00f0ff]/25 rounded-full flex items-center justify-center relative">
          {/* Crosshairs */}
          <div className="w-full h-[1px] bg-[#00f0ff]/30 absolute" />
          <div className="h-full w-[1px] bg-[#00f0ff]/30 absolute" />

          {/* Inner ring */}
          <div className="w-20 h-20 border border-dashed border-[#00f0ff]/40 rounded-full" />

          {/* Corner tick brackets */}
          <div className="absolute -top-3 -left-3 w-3 h-3 border-t-2 border-l-2 border-[#00f0ff]/60" />
          <div className="absolute -top-3 -right-3 w-3 h-3 border-t-2 border-r-2 border-[#00f0ff]/60" />
          <div className="absolute -bottom-3 -left-3 w-3 h-3 border-b-2 border-l-2 border-[#00f0ff]/60" />
          <div className="absolute -bottom-3 -right-3 w-3 h-3 border-b-2 border-r-2 border-[#00f0ff]/60" />
        </div>
      </div>

      {/* Bottom Floating Telemetry Bar */}
      <div className="absolute bottom-2 left-3 right-3 z-20 flex justify-between items-center text-[10px] font-mono text-[#00dbe9]/80 bg-[#05070A]/80 border border-[#00f0ff]/20 px-3 py-1.5 rounded pointer-events-none">
        <div className="flex items-center gap-3">
          <span className="text-[#b9cacb]">STATUS: <span className="text-[#72ff70]">LOCKED</span></span>
          <span className="hidden sm:inline">ALT: 418.2 KM [LEO]</span>
          <span className="hidden md:inline">INC: 51.64°</span>
        </div>
        <div className="text-right">
          <span>LAT/LON: <strong className="text-[#7df4ff]">{selectedTarget ? selectedTarget.formattedCoords : '00.00°N, 00.00°E'}</strong></span>
        </div>
      </div>

      {/* Scanning status indicator overlay if scan is active */}
      {isScanning && (
        <div className="absolute inset-0 bg-[#05070A]/60 backdrop-blur-xs flex flex-col items-center justify-center z-30 pointer-events-none">
          <div className="w-16 h-16 border-2 border-t-[#00f0ff] border-r-transparent border-b-[#ff0055] border-l-transparent rounded-full animate-spin mb-3" />
          <div className="font-mono text-sm tracking-widest text-[#7df4ff] animate-pulse">
            SCANNING ORBITAL TELEMETRY...
          </div>
          <div className="text-[11px] text-[#b9cacb] mt-1 font-mono">
            FETCHING MULTI-SPECTRAL NASA SATELLITE TILES
          </div>
        </div>
      )}
    </div>
  );
};
