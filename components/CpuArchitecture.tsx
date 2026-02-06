import React, { useMemo } from 'react';
import { Box, Text, Plane, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { CPU_COLORS, CORE_COUNT, CORE_SIZE, CORE_SPACING } from '../constants';

interface CpuArchitectureProps {
  coreStats: { id: number; load: number; temp: number }[];
}

export const CpuArchitecture: React.FC<CpuArchitectureProps> = ({ coreStats }) => {
  // Generate Core Positions
  const cores = useMemo(() => {
    const items = [];
    const cols = 4;
    for (let i = 0; i < CORE_COUNT; i++) {
      const row = Math.floor(i / cols);
      const col = i % cols;
      const x = (col - (cols - 1) / 2) * CORE_SPACING;
      const z = (row - 0.5) * CORE_SPACING;
      items.push({ id: i, position: [x, 0.2, z] as [number, number, number] });
    }
    return items;
  }, []);

  return (
    <group>
      {/* Main PCB Substrate */}
      <RoundedBox args={[14, 0.5, 10]} radius={0.2} smoothness={4} position={[0, -0.25, 0]}>
        <meshStandardMaterial 
          color={CPU_COLORS.PCB} 
          roughness={0.2} 
          metalness={0.8}
        />
      </RoundedBox>

      {/* Grid Pattern on PCB (Traces) */}
      <gridHelper args={[14, 28, CPU_COLORS.TRACE, CPU_COLORS.TRACE]} position={[0, 0.01, 0]} rotation={[0, 0, 0]} />

      {/* Cores */}
      {cores.map((core) => {
        const stats = coreStats.find(s => s.id === core.id) || { load: 0, temp: 40 };
        // Interpolate color based on load
        const color = new THREE.Color(CPU_COLORS.CORE_IDLE).lerp(
          new THREE.Color(CPU_COLORS.CORE_ACTIVE), 
          stats.load / 100
        );
        
        if (stats.load > 90) {
            color.lerp(new THREE.Color(CPU_COLORS.CORE_HOT), 0.5);
        }

        return (
          <group key={core.id} position={core.position}>
            {/* Core Block */}
            <RoundedBox args={[CORE_SIZE, 0.4, CORE_SIZE]} radius={0.05} smoothness={4}>
              <meshStandardMaterial 
                color={color} 
                emissive={color}
                emissiveIntensity={stats.load / 100 * 2}
                roughness={0.4}
                metalness={0.6}
              />
            </RoundedBox>
            
            {/* Core Label */}
            <Text
              position={[-0.5, 0.3, -0.5]}
              rotation={[-Math.PI / 2, 0, 0]}
              fontSize={0.2}
              color="white"
              anchorX="left"
              anchorY="top"
            >
              CORE {core.id}
            </Text>
            
             <Text
              position={[-0.5, 0.3, 0.5]}
              rotation={[-Math.PI / 2, 0, 0]}
              fontSize={0.15}
              color="#aaa"
              anchorX="left"
              anchorY="bottom"
            >
              {Math.round(stats.load)}%
            </Text>
          </group>
        );
      })}

      {/* L3 Cache (Shared) */}
      <group position={[0, 0.2, -3.5]}>
        <Box args={[8, 0.3, 1]}>
             <meshStandardMaterial 
                color={CPU_COLORS.CACHE_L3}
                emissive={CPU_COLORS.CACHE_L3}
                emissiveIntensity={0.5}
                roughness={0.3} 
                metalness={0.7} 
            />
        </Box>
        <Text position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.3} color="white">
            L3 SHARED CACHE
        </Text>
      </group>

       {/* Memory Interface (DRAM Controller) */}
       <group position={[0, 0.2, 3.5]}>
        <Box args={[8, 0.3, 1]}>
             <meshStandardMaterial 
                color={CPU_COLORS.MEMORY}
                emissive={CPU_COLORS.MEMORY}
                emissiveIntensity={0.5}
                roughness={0.3} 
                metalness={0.7} 
            />
        </Box>
        <Text position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.3} color="white">
            MEMORY CONTROLLER
        </Text>
      </group>

      {/* Bus Traces (Visual Only) */}
      <Plane args={[0.2, 8]} position={[-3, 0.02, 0]} rotation={[-Math.PI/2, 0, 0]}>
        <meshBasicMaterial color={CPU_COLORS.TRACE_ACTIVE} transparent opacity={0.3} />
      </Plane>
      <Plane args={[0.2, 8]} position={[3, 0.02, 0]} rotation={[-Math.PI/2, 0, 0]}>
        <meshBasicMaterial color={CPU_COLORS.TRACE_ACTIVE} transparent opacity={0.3} />
      </Plane>
    </group>
  );
};
