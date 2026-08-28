import { Router, Request, Response } from 'express';

export const nasaRouter = Router();

/**
 * Recursively rewrites any URL beginning with 'http://' to 'https://'.
 * This fixes the browser mixed-content security rejection on secure domains.
 */
export function sanitizeNasaData<T>(data: T): T {
  if (!data) return data;
  if (typeof data === 'string') {
    if (data.startsWith('http://')) {
      return data.replace(/^http:\/\//, 'https://') as unknown as T;
    }
    return data;
  }
  if (Array.isArray(data)) {
    return data.map(item => sanitizeNasaData(item)) as unknown as T;
  }
  if (typeof data === 'object') {
    const sanitized: Record<string, any> = {};
    for (const [key, value] of Object.entries(data)) {
      sanitized[key] = sanitizeNasaData(value);
    }
    return sanitized as T;
  }
  return data;
}

/**
 * GET /api/nasa/status or /api/status
 * Returns connection configuration state without exposing credentials.
 */
nasaRouter.get('/status', (req: Request, res: Response) => {
  const apiKey = process.env.NASA_API_KEY;
  const isConfigured = Boolean(apiKey && typeof apiKey === 'string' && apiKey.trim().length > 0);
  res.json({
    service: 'NASA Open APIs',
    configured: isConfigured,
    endpoints: ['apod', 'epic', 'earth', 'mars', 'neo'],
  });
});

/**
 * GET /api/nasa/apod
 * Astronomy Picture of the Day
 */
nasaRouter.get('/apod', async (req: Request, res: Response) => {
  const apiKey = process.env.NASA_API_KEY;
  if (!apiKey || typeof apiKey !== 'string' || !apiKey.trim()) {
    return res.status(500).json({ error: 'credential not configured' });
  }

  try {
    const url = new URL('https://api.nasa.gov/planetary/apod');
    url.searchParams.set('api_key', apiKey.trim());
    if (req.query.date && typeof req.query.date === 'string') {
      url.searchParams.set('date', req.query.date);
    }

    const response = await fetch(url.toString());
    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({ error: 'NASA API returned an error', details: errText });
    }

    const data = await response.json();
    const sanitized = sanitizeNasaData(data);
    res.json(sanitized);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch NASA APOD', message: err?.message || 'Unknown error' });
  }
});

/**
 * GET /api/nasa/epic
 * DSCOVR Earth Polychromatic Imaging Camera (Full disc Earth photos)
 */
nasaRouter.get('/epic', async (req: Request, res: Response) => {
  const apiKey = process.env.NASA_API_KEY;
  if (!apiKey || typeof apiKey !== 'string' || !apiKey.trim()) {
    return res.status(500).json({ error: 'credential not configured' });
  }

  try {
    const url = new URL('https://api.nasa.gov/EPIC/api/natural');
    url.searchParams.set('api_key', apiKey.trim());

    const response = await fetch(url.toString());
    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({ error: 'NASA API returned an error', details: errText });
    }

    const items = await response.json();
    if (Array.isArray(items)) {
      const enhanced = items.slice(0, 10).map((item: any) => {
        const dateParts = (item.date || '').split(' ')[0].split('-');
        let imageUrl = '';
        if (dateParts.length === 3) {
          imageUrl = `https://epic.gsfc.nasa.gov/archive/natural/${dateParts[0]}/${dateParts[1]}/${dateParts[2]}/png/${item.image}.png`;
        }
        return {
          ...item,
          image_url: imageUrl,
        };
      });
      return res.json(sanitizeNasaData(enhanced));
    }

    res.json(sanitizeNasaData(items));
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch NASA EPIC imagery', message: err?.message || 'Unknown error' });
  }
});

/**
 * GET /api/nasa/earth
 * NASA Landsat / Earth Imagery for latitude and longitude
 */
nasaRouter.get('/earth', async (req: Request, res: Response) => {
  const apiKey = process.env.NASA_API_KEY;
  if (!apiKey || typeof apiKey !== 'string' || !apiKey.trim()) {
    return res.status(500).json({ error: 'credential not configured' });
  }

  try {
    const lat = req.query.lat ? String(req.query.lat) : '36.05';
    const lon = req.query.lon ? String(req.query.lon) : '-112.14';

    const url = new URL('https://api.nasa.gov/planetary/earth/assets');
    url.searchParams.set('lat', lat);
    url.searchParams.set('lon', lon);
    url.searchParams.set('dim', '0.15');
    url.searchParams.set('api_key', apiKey.trim());

    const response = await fetch(url.toString());
    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({ error: 'NASA Earth API error', details: errText });
    }

    const data = await response.json();
    res.json(sanitizeNasaData(data));
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch NASA Earth imagery', message: err?.message || 'Unknown error' });
  }
});

/**
 * GET /api/nasa/mars
 * Mars Curiosity Rover photographs
 */
nasaRouter.get('/mars', async (req: Request, res: Response) => {
  const apiKey = process.env.NASA_API_KEY;
  if (!apiKey || typeof apiKey !== 'string' || !apiKey.trim()) {
    return res.status(500).json({ error: 'credential not configured' });
  }

  try {
    const url = new URL('https://api.nasa.gov/mars-photos/api/v1/rovers/curiosity/photos');
    url.searchParams.set('sol', '1000');
    url.searchParams.set('api_key', apiKey.trim());

    const response = await fetch(url.toString());
    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({ error: 'NASA Mars API error', details: errText });
    }

    const data = await response.json();
    res.json(sanitizeNasaData(data));
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch Mars Rover photos', message: err?.message || 'Unknown error' });
  }
});

/**
 * GET /api/nasa/neo
 * Near Earth Asteroids telemetry
 */
nasaRouter.get('/neo', async (req: Request, res: Response) => {
  const apiKey = process.env.NASA_API_KEY;
  if (!apiKey || typeof apiKey !== 'string' || !apiKey.trim()) {
    return res.status(500).json({ error: 'credential not configured' });
  }

  try {
    const url = new URL('https://api.nasa.gov/neo/rest/v1/feed');
    url.searchParams.set('api_key', apiKey.trim());

    const response = await fetch(url.toString());
    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({ error: 'NASA NEO API error', details: errText });
    }

    const data = await response.json();
    res.json(sanitizeNasaData(data));
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch Near Earth Asteroid data', message: err?.message || 'Unknown error' });
  }
});
