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
      return res.json(sanitizePayload(enhanced));
    }

    return res.json(sanitizePayload(items));
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch NASA EPIC imagery', message: err?.message || 'Unknown error' });
  }
}
