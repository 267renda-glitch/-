import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import '../types';

const COUNT = 300;

export const FairyDust: React.FC = () => {
  const mesh = useRef<THREE.Points>(null);

  // Initial random positions
  const { positions, phases } = useMemo(() => {
    const pos = new Float32Array(COUNT * 3);
    const phs = new Float32Array(COUNT);
    
    for (let i = 0; i < COUNT; i++) {
      const r = 2 + Math.random() * 3;
      const theta = Math.random() * Math.PI * 2;
      const y = Math.random() * 10 - 2;
      
      pos[i * 3] = r * Math.cos(theta);
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = r * Math.sin(theta);
      
      phs[i] = Math.random() * Math.PI * 2;
    }
    return { positions: pos, phases: phs };
  }, []);

  useFrame((state) => {
    if (!mesh.current) return;
    const time = state.clock.getElapsedTime();
    const positions = mesh.current.geometry.attributes.position.array as Float32Array;

    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3;
      // Spiral upwards
      const y = positions[i3 + 1];
      const phase = phases[i];
      
      // Upward movement
      let newY = y + 0.01 + Math.sin(time + phase) * 0.005;
      if (newY > 8) newY = -2;

      // Spiral radius logic
      const radiusBase = 3.5 - (newY + 2) * 0.25; // Narrower at top
      const angle = time * 0.2 + phase + (newY * 0.5);
      
      positions[i3] = Math.cos(angle) * radiusBase;
      positions[i3 + 1] = newY;
      positions[i3 + 2] = Math.sin(angle) * radiusBase;
    }
    mesh.current.geometry.attributes.position.needsUpdate = true;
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
        size={0.08}
        color="#ffd700"
        transparent
        opacity={0.6}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};
