import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import '../types';

const COUNT = 1500;

export const Snow: React.FC = () => {
  const mesh = useRef<THREE.Points>(null);

  // Generate random positions and velocities
  const { positions, velocities } = useMemo(() => {
    const pos = new Float32Array(COUNT * 3);
    const vel = new Float32Array(COUNT * 3);
    
    for (let i = 0; i < COUNT; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 25;     // x
      pos[i * 3 + 1] = Math.random() * 20;         // y
      pos[i * 3 + 2] = (Math.random() - 0.5) * 25; // z

      vel[i * 3] = (Math.random() - 0.5) * 0.02;   // x vel
      vel[i * 3 + 1] = -Math.random() * 0.05 - 0.02; // y vel (falling)
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.02; // z vel
    }
    
    return { positions: pos, velocities: vel };
  }, []);

  useFrame(() => {
    if (!mesh.current) return;
    
    const positions = mesh.current.geometry.attributes.position.array as Float32Array;

    for (let i = 0; i < COUNT; i++) {
      // Update X and Z slightly for drift
      positions[i * 3] += velocities[i * 3];
      positions[i * 3 + 2] += velocities[i * 3 + 2];
      
      // Update Y (falling)
      positions[i * 3 + 1] += velocities[i * 3 + 1];

      // Reset if below floor
      if (positions[i * 3 + 1] < -5) {
        positions[i * 3 + 1] = 15;
        positions[i * 3] = (Math.random() - 0.5) * 25;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 25;
      }
    }
    
    mesh.current.geometry.attributes.position.needsUpdate = true;
    // Rotate entire system slowly
    mesh.current.rotation.y += 0.0005;
  });

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={COUNT}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.1}
        color="#ffffff"
        transparent
        opacity={0.8}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};