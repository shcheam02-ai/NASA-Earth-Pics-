import { TargetLocation } from '../types';
import { QUICK_TARGETS } from '../data/targets';

/**
 * Converts Latitude & Longitude to 3D Cartesian coordinates on a sphere of radius R
 */
export function latLonToVector3(lat: number, lon: number, radius: number): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);

  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);

  return [x, y, z];
}

/**
 * Converts 3D Cartesian coordinates on a sphere to Latitude & Longitude
 */
export function vector3ToLatLon(x: number, y: number, z: number, radius: number): { lat: number; lon: number } {
  const normY = Math.max(-1, Math.min(1, y / radius));
  const lat = 90 - Math.acos(normY) * (180 / Math.PI);
  
  // Adjusted for standard spherical UV texture mapping
  let lon = (Math.atan2(z, -x) * (180 / Math.PI)) - 180;
  while (lon < -180) lon += 360;
  while (lon > 180) lon -= 360;

  return {
    lat: Number(lat.toFixed(2)),
    lon: Number(lon.toFixed(2))
  };
}

/**
 * Formats decimal coordinates into military / HUD style: 36.10°N, 112.11°W
 */
export function formatCoordinates(lat: number, lon: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}°${latDir}, ${Math.abs(lon).toFixed(2)}°${lonDir}`;
}

/**
 * Computes great-circle distance between two points in km
 */
export function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Finds the closest known target or creates a custom orbital coordinate target
 */
export function resolveLocationFromCoords(lat: number, lon: number): TargetLocation {
  let closest: TargetLocation | null = null;
  let minDistance = Infinity;

  for (const target of QUICK_TARGETS) {
    const dist = haversineDistance(lat, lon, target.lat, target.lon);
    if (dist < minDistance) {
      minDistance = dist;
      closest = target;
    }
  }

  // If clicked within 400 km of a major target, snap to that target
  if (closest && minDistance < 400) {
    return closest;
  }

  // Otherwise, construct a custom dynamic target
  const formatted = formatCoordinates(lat, lon);
  const isOcean = Math.abs(lat) < 55 && (
    (lon < -25 && lon > -60 && lat < 10) || // South Atlantic
    (lon < -110 && lon > -170) || // Central Pacific
    (lon > 60 && lon < 95 && lat < 5) // Indian Ocean
  );

  const regionName = isOcean ? 'OCEANIC_TRENCH_GRID' : 'SECTOR_POINT';
  
  // Real world satellite imagery tile from ESRI World Imagery / Sentinel
  // (Provides global coverage for any latitude / longitude)
  const esriSatUrl = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=${lon - 0.25},${lat - 0.25},${lon + 0.25},${lat + 0.25}&bboxSR=4326&imageSR=4326&size=800,600&f=image`;

  return {
    id: `custom-${lat.toFixed(2)}-${lon.toFixed(2)}`,
    name: `${regionName}_[${formatted}]`,
    category: isOcean ? 'WATER' : 'GEOLOGY',
    lat,
    lon,
    formattedCoords: formatted,
    elevation: isOcean ? '-3,800 M' : '420 M',
    country: isOcean ? 'International Waters' : 'Orbital Survey Sector',
    satelliteImage: esriSatUrl,
    satelliteImageAlt: `High resolution satellite capture for coordinates ${formatted}`,
    description: `Orbital scan registered for coordinates ${formatted}. Multi-spectral imagery captured by orbital sensors reveals surface reflectance, elevation contours, and geophysical patterns.`,
    tags: [isOcean ? 'PELAGIC' : 'TERRAIN', 'COORDS_LOCK', 'SURVEY_GRID', 'RADAR_SCAN'],
    wikiTitle: isOcean ? 'Ocean' : 'Earth',
    wikiUrl: isOcean ? 'https://en.wikipedia.org/wiki/Ocean' : `https://en.wikipedia.org/wiki/Earth`,
    funFactForKids: `Did you know that Earth is the only known planet in our solar system with liquid water on its surface? From orbit, satellites scan these exact coordinates every 90 minutes!`
  };
}

/**
 * Searches for coordinates or matching place names
 */
export function searchLocations(query: string): TargetLocation | null {
  const clean = query.trim().toLowerCase();
  if (!clean) return null;

  // Check matching target by name or tag
  const matched = QUICK_TARGETS.find(t => 
    t.name.toLowerCase().includes(clean) || 
    t.country?.toLowerCase().includes(clean) ||
    t.tags.some(tag => tag.toLowerCase().includes(clean))
  );
  if (matched) return matched;

  // Check if user entered numbers e.g. "36.10, -112.11" or "36.10 112.11"
  const coordsRegex = /(-?\d+(?:\.\d+)?)[,\s]+(-?\d+(?:\.\d+)?)/;
  const match = clean.match(coordsRegex);
  if (match) {
    const parsedLat = parseFloat(match[1]);
    const parsedLon = parseFloat(match[2]);
    if (!isNaN(parsedLat) && !isNaN(parsedLon) && parsedLat >= -90 && parsedLat <= 90 && parsedLon >= -180 && parsedLon <= 180) {
      return resolveLocationFromCoords(parsedLat, parsedLon);
    }
  }

  return null;
}
