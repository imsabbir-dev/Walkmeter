import Dexie, { Table } from 'dexie';

export interface WalkingSession {
  id?: number;
  startTime: number;
  endTime?: number;
  duration: number; // seconds
  distance: number; // meters
  steps: number;
  avgSpeed: number; // m/s
  calories: number;
  isActive: boolean;
}

export interface LocationPoint {
  id?: number;
  sessionId: number;
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

export class WalkMeterDB extends Dexie {
  sessions!: Table<WalkingSession>;
  locationPoints!: Table<LocationPoint>;

  constructor() {
    super('WalkMeterDB');
    this.version(1).stores({
      sessions: '++id, startTime, endTime, isActive',
      locationPoints: '++id, sessionId, timestamp'
    });
  }
}

export const db = new WalkMeterDB();
