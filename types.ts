export enum SimulationState {
  IDLE = 'IDLE',
  RUNNING = 'RUNNING',
  PAUSED = 'PAUSED'
}

export interface CoreStats {
  id: number;
  load: number;
  temperature: number;
  activeThreads: number;
}

export interface SimulationMetrics {
  ips: number; // Instructions per second
  memoryUsage: number; // GB
  cacheHits: number; // Percentage
  totalInstructions: number;
}

export interface DataPacket {
  id: number;
  position: [number, number, number];
  target: [number, number, number];
  stage: 'FETCH' | 'DECODE' | 'EXECUTE' | 'STORE';
  progress: number;
  speed: number;
  color: string;
}