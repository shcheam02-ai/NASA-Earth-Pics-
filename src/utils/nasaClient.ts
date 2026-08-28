export interface NasaStatus {
  service: string;
  configured: boolean;
  endpoints: string[];
}

export interface NasaApod {
  title: string;
  date: string;
  explanation: string;
  url: string;
  hdurl?: string;
  media_type: 'image' | 'video';
  copyright?: string;
}

export interface NasaEpicItem {
  identifier: string;
  caption: string;
  image: string;
  date: string;
  image_url?: string;
  centroid_coordinates?: {
    lat: number;
    lon: number;
  };
}

export interface NasaMarsPhoto {
  id: number;
  img_src: string;
  earth_date: string;
  camera: {
    name: string;
    full_name: string;
  };
  rover: {
    name: string;
    status: string;
  };
}

export async function checkNasaApiStatus(): Promise<NasaStatus> {
  try {
    const res = await fetch('/api/nasa/status');
    if (!res.ok) {
      return { service: 'NASA Open APIs', configured: false, endpoints: [] };
    }
    return await res.json();
  } catch {
    return { service: 'NASA Open APIs', configured: false, endpoints: [] };
  }
}

export async function fetchNasaApod(date?: string): Promise<{ success: boolean; data?: NasaApod; error?: string }> {
  try {
    const url = date ? `/api/nasa/apod?date=${encodeURIComponent(date)}` : '/api/nasa/apod';
    const res = await fetch(url);
    const body = await res.json();
    if (!res.ok) {
      return { success: false, error: body?.error || `HTTP ${res.status}` };
    }
    return { success: true, data: body };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Network failure connecting to NASA backend' };
  }
}

export async function fetchNasaEpic(): Promise<{ success: boolean; data?: NasaEpicItem[]; error?: string }> {
  try {
    const res = await fetch('/api/nasa/epic');
    const body = await res.json();
    if (!res.ok) {
      return { success: false, error: body?.error || `HTTP ${res.status}` };
    }
    return { success: true, data: body };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Network failure connecting to NASA backend' };
  }
}

export async function fetchNasaMars(): Promise<{ success: boolean; data?: NasaMarsPhoto[]; error?: string }> {
  try {
    const res = await fetch('/api/nasa/mars');
    const body = await res.json();
    if (!res.ok) {
      return { success: false, error: body?.error || `HTTP ${res.status}` };
    }
    const photos = body?.photos || (Array.isArray(body) ? body : []);
    return { success: true, data: photos };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Network failure connecting to NASA backend' };
  }
}

export async function fetchNasaNeo(): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    const res = await fetch('/api/nasa/neo');
    const body = await res.json();
    if (!res.ok) {
      return { success: false, error: body?.error || `HTTP ${res.status}` };
    }
    return { success: true, data: body };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Network failure connecting to NASA backend' };
  }
}

