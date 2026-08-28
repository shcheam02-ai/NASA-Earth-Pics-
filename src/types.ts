export interface TargetLocation {
  id: string;
  name: string;
  category: 'WONDER' | 'GEOLOGY' | 'WATER' | 'SPACE' | 'BIO';
  lat: number;
  lon: number;
  formattedCoords: string;
  elevation?: string;
  country?: string;
  satelliteImage: string;
  satelliteImageAlt?: string;
  description: string;
  tags: string[];
  wikiTitle: string;
  wikiUrl: string;
  funFactForKids: string;
}

export interface LogMessage {
  id: string;
  type: 'SYSTEM' | 'NET' | 'DATA' | 'WARN' | 'CMD' | 'SAT';
  text: string;
  timestamp: string;
}

export type ViewTab = 'MISSIONS' | 'SATELLITE' | 'RECORDS';
export type SideTab = 'DASHBOARD' | 'LIVE_FEED' | 'TARGETS' | 'COORDS';
export type SensorMode = 'TRUE_COLOR' | 'INFRARED' | 'NIGHT_LIGHTS';
