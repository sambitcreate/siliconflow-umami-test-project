import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Stars } from '@react-three/drei';
import { CpuArchitecture } from './components/CpuArchitecture';
import { DataParticles } from './components/DataParticles';
import { SimulationControls } from './components/SimulationControls';
import { SimulationState, CoreStats, SimulationMetrics } from './types';
import { CORE_COUNT } from './constants';

const App: React.FC = () => {
  // --- State ---
  const [simState, setSimState] = useState<SimulationState>(SimulationState.IDLE);
  
  const [metrics, setMetrics] = useState<SimulationMetrics>({
    ips: 0,
    memoryUsage: 2.4,
    cacheHits: 85,
    totalInstructions: 0
  });

  const [coreStats, setCoreStats] = useState<CoreStats[]>(
    Array.from({ length: CORE_COUNT }, (_, i) => ({
      id: i,
      load: 0,
      temperature: 35,
      activeThreads: 0
    }))
  );

  // --- Logic ---

  // Simulation Loop for Logic (UI updates)
  useEffect(() => {
    let interval: number;

    if (simState === SimulationState.RUNNING) {
      interval = window.setInterval(() => {
        setCoreStats(prev => prev.map(core => {
          // Simulate dynamic load changes
          const change = (Math.random() - 0.5) * 20;
          let newLoad = Math.max(0, Math.min(100, core.load + change));
          
          // Temperature follows load with lag
          let newTemp = core.temperature + (newLoad - core.temperature) * 0.1;

          return {
            ...core,
            load: newLoad,
            temperature: newTemp,
            activeThreads: Math.ceil(newLoad / 20)
          };
        }));

        setMetrics(prev => ({
          ...prev,
          ips: Math.floor(20000 + Math.random() * 5000 + (prev.totalInstructions % 1000)),
          cacheHits: Math.min(99, Math.max(70, prev.cacheHits + (Math.random() - 0.5) * 2)),
        }));

      }, 500);
    } else {
        // Cool down when paused
         setCoreStats(prev => prev.map(core => ({
             ...core,
             load: Math.max(0, core.load - 5),
             temperature: Math.max(30, core.temperature - 1)
         })));
         
         setMetrics(prev => ({ ...prev, ips: 0 }));
    }

    return () => clearInterval(interval);
  }, [simState]);


  const handlePacketProcessed = useCallback(() => {
     setMetrics(prev => ({
         ...prev,
         totalInstructions: prev.totalInstructions + 1
     }));
  }, []);

  const togglePlay = () => {
    setSimState(prev => prev === SimulationState.RUNNING ? SimulationState.PAUSED : SimulationState.RUNNING);
  };

  const resetSim = () => {
    setSimState(SimulationState.IDLE);
    setMetrics({
        ips: 0,
        memoryUsage: 2.4,
        cacheHits: 85,
        totalInstructions: 0
    });
    setCoreStats(Array.from({ length: CORE_COUNT }, (_, i) => ({
      id: i,
      load: 0,
      temperature: 35,
      activeThreads: 0
    })));
  };

  return (
    <div className="w-full h-full bg-[#111] text-white overflow-hidden relative selection:bg-google-blue/30">
      
      {/* 3D Scene Layer */}
      <div className="absolute inset-0 z-0">
        <Canvas 
          camera={{ position: [0, 8, 12], fov: 45 }}
          shadows
          dpr={[1, 2]} // Optimize pixel ratio
          gl={{ antialias: true, toneMappingExposure: 1.2 }}
        >
          <fog attach="fog" args={['#050505', 10, 40]} />
          <ambientLight intensity={0.2} />
          <pointLight position={[10, 10, 10]} intensity={1} color="#4285F4" />
          <pointLight position={[-10, 10, -10]} intensity={1} color="#F28B82" />
          
          <Stars radius={100} depth={50} count={2000} factor={4} saturation={0} fade speed={1} />
          
          <group position={[0, -0.5, 0]}>
            <CpuArchitecture coreStats={coreStats} />
            <DataParticles simulationState={simState} onPacketProcessed={handlePacketProcessed} />
          </group>
          
          <ContactShadows resolution={1024} scale={40} blur={2} opacity={0.5} far={10} color="#000000" />
          <OrbitControls 
            minPolarAngle={0} 
            maxPolarAngle={Math.PI / 2.2} 
            maxDistance={25}
            minDistance={5}
            enablePan={false}
          />
          
          {/* Subtle Environment reflections */}
          <Environment preset="city" />
        </Canvas>
      </div>

      {/* UI Overlay Layer */}
      <SimulationControls 
        state={simState}
        onTogglePlay={togglePlay}
        onReset={resetSim}
        metrics={metrics}
        coreStats={coreStats}
      />
    </div>
  );
};

export default App;
