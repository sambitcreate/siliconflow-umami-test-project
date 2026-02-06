import React from 'react';
import { Play, Pause, RotateCcw, Activity, Cpu, Zap } from 'lucide-react';
import { SimulationState, SimulationMetrics, CoreStats } from '../types';

interface ControlsProps {
  state: SimulationState;
  onTogglePlay: () => void;
  onReset: () => void;
  metrics: SimulationMetrics;
  coreStats: CoreStats[];
}

export const SimulationControls: React.FC<ControlsProps> = ({ 
  state, 
  onTogglePlay, 
  onReset,
  metrics,
  coreStats
}) => {
  
  // Calculate aggregate core stats
  const avgLoad = coreStats.reduce((acc, curr) => acc + curr.load, 0) / coreStats.length;
  const avgTemp = coreStats.reduce((acc, curr) => acc + curr.temperature, 0) / coreStats.length;

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6">
      
      {/* Header / Top Bar */}
      <div className="flex justify-between items-start pointer-events-auto">
        <div>
          <h1 className="text-white text-3xl font-bold tracking-tight">SiliconFlow</h1>
          <p className="text-gray-400 text-sm mt-1">Architecture: Octa-Core RISC-V Simulation</p>
        </div>
        
        {/* Live Metrics Panel */}
        <div className="bg-google-surface/90 backdrop-blur-md rounded-xl p-4 border border-white/10 w-64">
           <div className="flex items-center gap-2 mb-3">
             <Activity className="w-4 h-4 text-google-blue" />
             <span className="text-xs font-semibold text-gray-300 uppercase tracking-wider">System Status</span>
           </div>
           
           <div className="space-y-3">
             <div>
                <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-400">Total Load</span>
                    <span className="text-google-green font-mono">{Math.round(avgLoad)}%</span>
                </div>
                <div className="h-1 bg-gray-700 rounded-full overflow-hidden">
                    <div className="h-full bg-google-green transition-all duration-300" style={{ width: `${avgLoad}%` }}></div>
                </div>
             </div>

             <div className="grid grid-cols-2 gap-2">
                <div className="bg-black/40 rounded p-2">
                    <div className="text-[10px] text-gray-500 mb-1">IPS</div>
                    <div className="text-lg font-mono text-white leading-none">{(metrics.ips / 1000).toFixed(1)}k</div>
                </div>
                <div className="bg-black/40 rounded p-2">
                    <div className="text-[10px] text-gray-500 mb-1">CACHE</div>
                    <div className="text-lg font-mono text-white leading-none">{metrics.cacheHits}%</div>
                </div>
             </div>
           </div>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="flex items-end justify-center pointer-events-auto mb-8">
        <div className="bg-google-surface/90 backdrop-blur-xl rounded-full px-6 py-3 flex items-center gap-6 border border-white/10 shadow-2xl">
          
          <button 
            onClick={onTogglePlay}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-200 ${
              state === SimulationState.RUNNING 
                ? 'bg-google-red hover:bg-red-400 text-black' 
                : 'bg-google-blue hover:bg-blue-300 text-black'
            }`}
          >
            {state === SimulationState.RUNNING ? <Pause fill="currentColor" /> : <Play fill="currentColor" className="ml-1"/>}
          </button>

          <div className="h-8 w-[1px] bg-white/20"></div>

          <div className="flex flex-col">
            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Simulation Control</span>
            <div className="flex items-center gap-4">
                <button 
                  onClick={onReset}
                  className="p-2 hover:bg-white/10 rounded-full text-white transition-colors"
                  title="Reset Simulation"
                >
                    <RotateCcw size={20} />
                </button>
                <div className="text-xs text-gray-500 font-mono">
                    T: {(metrics.totalInstructions).toLocaleString()} OPS
                </div>
            </div>
          </div>
        </div>
      </div>

      {/* Side Legend */}
      <div className="absolute left-6 bottom-10 pointer-events-auto bg-google-surface/80 backdrop-blur p-4 rounded-lg border border-white/5">
        <h3 className="text-xs font-bold text-gray-400 mb-2 uppercase">Legend</h3>
        <div className="space-y-2 text-xs text-gray-300">
            <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-google-blue shadow-[0_0_8px_rgba(138,180,248,0.6)]"></div>
                <span>Read Request (RAM → Core)</span>
            </div>
             <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-google-yellow shadow-[0_0_8px_rgba(253,214,99,0.6)]"></div>
                <span>Write Back (Core → RAM)</span>
            </div>
             <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-google-green opacity-50"></div>
                <span>Active Core</span>
            </div>
             <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-google-red opacity-50"></div>
                <span>High Load / Thermal Throttle</span>
            </div>
        </div>
      </div>

    </div>
  );
};
