import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LightMode, TreeState } from '../types';

interface TreeProps {
  lightMode: LightMode;
  treeState: TreeState;
}

// --- Shader for Foliage ---
// Interpolates between chaos (sphere) and target (tree cone) positions on GPU
const FoliageShaderMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uProgress: { value: 0 }, // 0 = Chaos, 1 = Formed
    uColor1: { value: new THREE.Color('#001a0f') }, // Deep dark green
    uColor2: { value: new THREE.Color('#004d2e') }, // Vibrant emerald
    uSilver: { value: new THREE.Color('#ffffff') }, // Silver tips
  },
  vertexShader: `
    uniform float uTime;
    uniform float uProgress;
    attribute vec3 aChaosPos;
    attribute float aRandom;
    varying vec3 vColor;
    varying float vAlpha;

    // Cubic ease out for smooth snap
    float easeOutCubic(float x) {
      return 1.0 - pow(1.0 - x, 3.0);
    }

    void main() {
      // Interpolate position
      float p = easeOutCubic(uProgress);
      vec3 pos = mix(aChaosPos, position, p);
      
      // Add subtle wind/breathing effect when formed
      if (uProgress > 0.9) {
        pos.x += sin(uTime * 2.0 + pos.y) * 0.02;
        pos.z += cos(uTime * 1.5 + pos.y) * 0.02;
      }

      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mvPosition;

      // Size attenuation
      gl_PointSize = (40.0 * aRandom + 20.0) * (1.0 / -mvPosition.z);
      
      // Color mixing: Chaos is dusty gray/green, Formed is rich emerald
      vec3 chaosColor = vec3(0.3, 0.35, 0.32);
      vec3 formedColor = mix(vec3(0.0, 0.1, 0.05), vec3(0.0, 0.3, 0.15), aRandom);
      
      // Occasional silver tip
      if (aRandom > 0.9) formedColor = vec3(0.8, 0.8, 0.85);

      vColor = mix(chaosColor, formedColor, p);
      vAlpha = 0.6 + 0.4 * aRandom;
    }
  `,
  fragmentShader: `
    varying vec3 vColor;
    varying float vAlpha;

    void main() {
      // Circular particle
      vec2 coord = gl_PointCoord - vec2(0.5);
      float dist = length(coord);
      if (dist > 0.5) discard;

      // Soft edge
      float alpha = vAlpha * (1.0 - smoothstep(0.3, 0.5, dist));
      gl_FragColor = vec4(vColor, alpha);
    }
  `
};

export const Tree: React.FC<TreeProps> = ({ lightMode, treeState }) => {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const gemsRef = useRef<THREE.InstancedMesh>(null);
  const pearlsRef = useRef<THREE.InstancedMesh>(null);
  const lightsRef = useRef<THREE.InstancedMesh>(null);
  const starRef = useRef<THREE.Group>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  // Animation Progress State
  const progress = useRef(0); // 0 = Chaos, 1 = Formed

  // --- 1. Generate Foliage Data (25k particles) ---
  const foliageCount = 35000;
  const foliageData = useMemo(() => {
    const targetPos = new Float32Array(foliageCount * 3);
    const chaosPos = new Float32Array(foliageCount * 3);
    const randoms = new Float32Array(foliageCount);

    for (let i = 0; i < foliageCount; i++) {
      // TARGET: Cone shape
      // H: -2 to 6
      const h = Math.random() * 8 - 2; 
      // Radius at this height (Cone formula + some noise for volume)
      const maxR = Math.max(0, (6.5 - h) * 0.45);
      const r = Math.random() * maxR;
      const theta = Math.random() * Math.PI * 2;
      
      targetPos[i * 3] = r * Math.cos(theta);
      targetPos[i * 3 + 1] = h;
      targetPos[i * 3 + 2] = r * Math.sin(theta);

      // CHAOS: Random Sphere
      const cr = 8 + Math.random() * 8; // Large spread
      const cTheta = Math.random() * Math.PI * 2;
      const cPhi = Math.acos(2 * Math.random() - 1);
      
      chaosPos[i * 3] = cr * Math.sin(cPhi) * Math.cos(cTheta);
      chaosPos[i * 3 + 1] = cr * Math.sin(cPhi) * Math.sin(cTheta);
      chaosPos[i * 3 + 2] = cr * Math.cos(cPhi);

      randoms[i] = Math.random();
    }
    return { targetPos, chaosPos, randoms };
  }, []);

  // --- 2. Generate Ornament Data ---
  const createOrnamentData = (count: number, type: 'gem' | 'pearl' | 'light') => {
    const data = [];
    for (let i = 0; i < count; i++) {
      // TARGET
      const h = Math.random() * 7 - 1.5; // -1.5 to 5.5
      // Surface of cone
      const surfaceR = Math.max(0, (6.5 - h) * 0.45);
      const r = type === 'light' ? surfaceR - 0.2 : surfaceR + 0.1; // Lights inside, ornaments outside
      const theta = Math.random() * Math.PI * 2;
      
      const target = new THREE.Vector3(r * Math.cos(theta), h, r * Math.sin(theta));

      // CHAOS
      const cr = 10 + Math.random() * 5;
      const cTheta = Math.random() * Math.PI * 2;
      const cPhi = Math.acos(2 * Math.random() - 1);
      const chaos = new THREE.Vector3(
        cr * Math.sin(cPhi) * Math.cos(cTheta),
        cr * Math.sin(cPhi) * Math.sin(cTheta),
        cr * Math.cos(cPhi)
      );

      // Color/Scale specifics
      const scale = type === 'gem' ? 0.15 + Math.random() * 0.1 : 
                    type === 'pearl' ? 0.12 : 
                    0.08;
      
      data.push({ target, chaos, scale, random: Math.random() });
    }
    return data;
  };

  const gemsData = useMemo(() => createOrnamentData(60, 'gem'), []);
  const pearlsData = useMemo(() => createOrnamentData(80, 'pearl'), []);
  const lightsData = useMemo(() => createOrnamentData(150, 'light'), []);

  // --- 3. Animation Loop ---
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    
    // Update Master Progress based on State
    const targetProgress = treeState === TreeState.FORMED ? 1 : 0;
    // Lerp progress slowly for cinematic feel
    progress.current = THREE.MathUtils.lerp(progress.current, targetProgress, dt * 1.5);
    
    const p = progress.current;
    const time = state.clock.getElapsedTime();

    // -- A. Update Foliage Shader --
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = time;
      materialRef.current.uniforms.uProgress.value = p;
    }

    // -- B. Helper for Physics/Weight Simulation --
    // Returns a remapped progress [0,1] for a given item based on its weight.
    // Heavy items need higher global progress to start moving (appear later in assembly).
    const getWeightProgress = (globalP: number, startThreshold: number, endThreshold: number) => {
      return THREE.MathUtils.smoothstep(globalP, startThreshold, endThreshold);
    };

    // -- C. Update Gems (HEAVY - Arrive Last) --
    if (gemsRef.current) {
      // Gems start moving when global progress > 0.4, finish at 1.0
      const gemP = getWeightProgress(p, 0.3, 1.0);
      
      gemsData.forEach((d, i) => {
        const pos = new THREE.Vector3().lerpVectors(d.chaos, d.target, gemP);
        
        // Add some rotation when floating
        const rotSpeed = (1 - gemP) * 2;
        dummy.position.copy(pos);
        dummy.rotation.set(time * rotSpeed + d.random, time * rotSpeed, d.random);
        dummy.scale.setScalar(d.scale * gemP); // Scale up as they arrive
        dummy.updateMatrix();
        gemsRef.current!.setMatrixAt(i, dummy.matrix);
      });
      gemsRef.current.instanceMatrix.needsUpdate = true;
    }

    // -- D. Update Pearls (MEDIUM) --
    if (pearlsRef.current) {
      // Pearls move 0.2 -> 0.8
      const pearlP = getWeightProgress(p, 0.1, 0.9);
      
      pearlsData.forEach((d, i) => {
        const pos = new THREE.Vector3().lerpVectors(d.chaos, d.target, pearlP);
        dummy.position.copy(pos);
        dummy.scale.setScalar(d.scale * pearlP);
        dummy.updateMatrix();
        pearlsRef.current!.setMatrixAt(i, dummy.matrix);
      });
      pearlsRef.current.instanceMatrix.needsUpdate = true;
    }

    // -- E. Update Lights (LIGHT - Arrive First) --
    if (lightsRef.current) {
      // Lights move 0.0 -> 0.7 (Fastest)
      const lightP = getWeightProgress(p, 0.0, 0.7);
      const color = new THREE.Color();

      lightsData.forEach((d, i) => {
        const pos = new THREE.Vector3().lerpVectors(d.chaos, d.target, lightP);
        dummy.position.copy(pos);
        
        // Pulse effect
        const pulse = 1 + Math.sin(time * 3 + d.random * 10) * 0.3;
        dummy.scale.setScalar(d.scale * lightP * pulse);
        dummy.updateMatrix();
        lightsRef.current!.setMatrixAt(i, dummy.matrix);

        // Color Handling
        if (lightMode === LightMode.OFF) {
          color.setHex(0x000000);
        } else if (lightMode === LightMode.WARM) {
          color.setHex(0xffaa33);
        } else if (lightMode === LightMode.COOL) {
          color.setHex(0xaaddff);
        } else {
          // Multi
          color.setHSL((d.random + time * 0.1) % 1, 0.9, 0.6);
        }
        
        // Boost for bloom
        color.multiplyScalar(4.0 * lightP); 
        lightsRef.current!.setColorAt(i, color);
      });
      lightsRef.current.instanceMatrix.needsUpdate = true;
      if (lightsRef.current.instanceColor) lightsRef.current.instanceColor.needsUpdate = true;
    }

    // -- F. Update Star Topper --
    if (starRef.current) {
        // Star arrives very last (Starts at 0.7, ends at 1.0)
        const starP = getWeightProgress(p, 0.7, 1.0);
        
        // Floating animation
        const floatY = Math.sin(time * 1.5) * 0.15;
        // Drop effect: Start high (y=12) and drop to tip (y=6.2)
        const yPos = THREE.MathUtils.lerp(12, 6.2, starP); 
        
        // Position
        starRef.current.position.set(0, yPos + floatY, 0);
        
        // Rotation: Slow spin
        starRef.current.rotation.y = time * 0.4;
        // Subtle tilt
        starRef.current.rotation.z = Math.sin(time * 0.5) * 0.05;

        // Scale: 0 -> 1 with bounce
        // Simple lerp for scale
        starRef.current.scale.setScalar(starP);
        
        // Visibility
        starRef.current.visible = starP > 0.01;
    }
  });

  return (
    <group>
      {/* 1. Foliage Cloud */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={foliageCount}
            array={foliageData.targetPos}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-aChaosPos"
            count={foliageCount}
            array={foliageData.chaosPos}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-aRandom"
            count={foliageCount}
            array={foliageData.randoms}
            itemSize={1}
          />
        </bufferGeometry>
        <shaderMaterial
          ref={materialRef}
          args={[FoliageShaderMaterial]}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* 2. Gems (Icosahedron - Heavy) */}
      <instancedMesh ref={gemsRef} args={[undefined, undefined, gemsData.length]}>
        <dodecahedronGeometry args={[1, 0]} /> {/* Faceted look */}
        <meshStandardMaterial 
          color="#ff3366" 
          roughness={0.1} 
          metalness={0.9} 
          emissive="#550022"
          emissiveIntensity={0.5}
        />
      </instancedMesh>

      {/* 3. Pearls (Sphere - Medium) */}
      <instancedMesh ref={pearlsRef} args={[undefined, undefined, pearlsData.length]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial 
          color="#eeeeee" 
          roughness={0.2} 
          metalness={0.7} 
        />
      </instancedMesh>

      {/* 4. Lights (Sphere - Light) */}
      <instancedMesh ref={lightsRef} args={[undefined, undefined, lightsData.length]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshStandardMaterial toneMapped={false} />
      </instancedMesh>

      {/* 5. Star Topper (Merkaba / Hexagram) */}
      <group ref={starRef}>
        {/* We create a Merkaba shape by intersecting two Tetrahedrons */}
        
        {/* Upward Tetrahedron */}
        <mesh>
            <tetrahedronGeometry args={[0.5, 0]} />
            <meshStandardMaterial 
                color="#ffffff" 
                emissive="#e0f7fa"
                emissiveIntensity={3}
                toneMapped={false}
                metalness={0.9}
                roughness={0.1}
            />
        </mesh>
        
        {/* Downward Tetrahedron */}
        <mesh rotation={[Math.PI, 0, 0]}>
            <tetrahedronGeometry args={[0.5, 0]} />
            <meshStandardMaterial 
                 color="#ffffff" 
                 emissive="#e0f7fa"
                 emissiveIntensity={3}
                 toneMapped={false}
                 metalness={0.9}
                 roughness={0.1}
            />
        </mesh>
        
        {/* Central Intense Glow */}
        <pointLight intensity={3} color="#ffffff" distance={8} decay={2} />
      </group>
    </group>
  );
};