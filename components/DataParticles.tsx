import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PACKET_COUNT, CORE_COUNT, CORE_SPACING } from '../constants';
import { SimulationState } from '../types';

interface DataParticlesProps {
  simulationState: SimulationState;
  onPacketProcessed: () => void;
}

interface ParticleData {
  offset: number; // 0 to 1 progress along path
  speed: number;
  pathType: 'WRITE' | 'READ';
  targetCoreIndex: number;
  active: boolean;
}

export const DataParticles: React.FC<DataParticlesProps> = ({ simulationState, onPacketProcessed }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  // Generate initial particle data
  const particles = useMemo(() => {
    const data: ParticleData[] = [];
    for (let i = 0; i < PACKET_COUNT; i++) {
      data.push({
        offset: Math.random(),
        speed: 0.005 + Math.random() * 0.01,
        pathType: Math.random() > 0.5 ? 'READ' : 'WRITE',
        targetCoreIndex: Math.floor(Math.random() * CORE_COUNT),
        active: true
      });
    }
    return data;
  }, []);

  // Reusable objects to avoid GC
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);

  useFrame((state) => {
    if (!meshRef.current) return;

    // Time scaling
    const delta = simulationState === SimulationState.RUNNING ? 1 : 0;
    
    particles.forEach((particle, i) => {
        if (!particle.active) return;

        // Update progress
        particle.offset += particle.speed * delta;
        if (particle.offset > 1) {
            particle.offset = 0;
            particle.pathType = Math.random() > 0.5 ? 'READ' : 'WRITE';
            particle.targetCoreIndex = Math.floor(Math.random() * CORE_COUNT);
            if (simulationState === SimulationState.RUNNING) {
                onPacketProcessed();
            }
        }

        // Calculate Position based on "Schematic" Paths
        // Path starts at Memory Controller (z=3.5)
        // Ends at L3 Cache (z=-3.5) or Core (z varies)
        
        let x = 0, y = 0.4, z = 0;

        // Determine Core Position
        const cols = 4;
        const coreRow = Math.floor(particle.targetCoreIndex / cols);
        const coreCol = particle.targetCoreIndex % cols;
        const coreX = (coreCol - (cols - 1) / 2) * CORE_SPACING;
        const coreZ = (coreRow - 0.5) * CORE_SPACING;

        // Logic for movement path
        // Segment 1: Memory (3.5) to Bus Junction (2.0)
        // Segment 2: Bus Junction (2.0) to Core Z (coreZ)
        // Segment 3: Into Core (coreX)
        
        // Simplified Spline-like interpolation
        if (particle.pathType === 'READ') {
            // RAM -> CORE
            if (particle.offset < 0.2) {
                // Memory Area
                const t = particle.offset / 0.2;
                x = (Math.random() - 0.5) * 6; // Scatter in memory
                z = 3.5;
                // Move towards center
                x = THREE.MathUtils.lerp(x, 0, t);
            } else if (particle.offset < 0.5) {
                // Main Bus travel up
                const t = (particle.offset - 0.2) / 0.3;
                z = THREE.MathUtils.lerp(3.5, coreZ, t);
                x = 0; // Center bus
            } else if (particle.offset < 0.8) {
                // Branch to Core
                const t = (particle.offset - 0.5) / 0.3;
                z = coreZ;
                x = THREE.MathUtils.lerp(0, coreX, t);
            } else {
                // Process in Core (Vibrate/Circle)
                const t = (particle.offset - 0.8) / 0.2;
                x = coreX + Math.sin(t * Math.PI * 4) * 0.2;
                z = coreZ + Math.cos(t * Math.PI * 4) * 0.2;
            }
            color.setHex(0x8AB4F8); // Blue for Read
        } else {
            // CORE -> RAM (Write Back) - Reverse logic essentially
             if (particle.offset < 0.2) {
                 // Process
                 x = coreX; 
                 z = coreZ;
             } else if (particle.offset < 0.5) {
                 // Core to Bus
                 const t = (particle.offset - 0.2) / 0.3;
                 x = THREE.MathUtils.lerp(coreX, 0, t);
                 z = coreZ;
             } else if (particle.offset < 0.8) {
                 // Bus to Memory
                 const t = (particle.offset - 0.5) / 0.3;
                 x = 0;
                 z = THREE.MathUtils.lerp(coreZ, 3.5, t);
             } else {
                 // Dissipate in Memory
                 const t = (particle.offset - 0.8) / 0.2;
                 x = (Math.random() - 0.5) * 6 * t;
                 z = 3.5;
             }
             color.setHex(0xFDD663); // Yellow for Write
        }

        dummy.position.set(x, y, z);
        
        // Scale pulse
        const scale = 1 + Math.sin(state.clock.elapsedTime * 10 + i) * 0.3;
        dummy.scale.set(scale, scale, scale);
        
        dummy.updateMatrix();
        meshRef.current.setMatrixAt(i, dummy.matrix);
        meshRef.current.setColorAt(i, color);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, PACKET_COUNT]}>
      <sphereGeometry args={[0.08, 8, 8]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
};
