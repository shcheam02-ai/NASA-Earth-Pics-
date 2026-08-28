import type { Request, Response } from 'express';

function sanitizePayload<T>(data: T): T {
  if (!data) return data;
  if (typeof data === 'string') {
    return data.startsWith('http://') ? (data.replace(/^http:\/\//, 'https://') as unknown as T) : data;
  }
  if (Array.isArray(data)) {
    return data.map(item => sanitizePayload(item)) as unknown as T;
  }
  if (typeof data === 'object') {
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(data)) {
      out[k] = sanitizePayload(v);
    }
    return out as T;
  }
  return data;
}

export default async function handler(req: Request, res: Response) {
  const apiKey = process.env.NASA_API_KEY;
  if (!apiKey || typeof apiKey !== 'string' || !apiKey.trim()) {
    return res.status(500).json({ error: 'credential not configured' });
  }

  try {
    const lat = req.query?.lat ? String(req.query.lat) : '36.05';
    const lon = req.query?.lon ? String(req.query.lon) : '-112.14';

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
    return res.json(sanitizePayload(data));
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch NASA Earth imagery', message: err?.message || 'Unknown error' });
  }
}
