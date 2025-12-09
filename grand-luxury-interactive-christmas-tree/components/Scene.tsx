import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Stars } from '@react-three/drei';
import { Tree } from './Tree';
import { Snow } from './Snow';
import { FairyDust } from './FairyDust';
import { Effects } from './Effects';
import { AppState } from '../types';

interface SceneProps {
  appState: AppState;
}

export const Scene: React.FC<SceneProps> = ({ appState }) => {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 2, 11], fov: 40 }} // Slightly further back for grandeur
      dpr={[1, 2]} 
      gl={{ 
        antialias: false, 
        toneMappingExposure: 1.2,
        powerPreference: "high-performance"
      }} 
    >
      <color attach="background" args={['#000905']} /> {/* Very deep green-black */}
      
      {/* Cinematic Lighting Setup */}
      <ambientLight intensity={0.2} color="#002211" />
      
      {/* Main Highlight */}
      <spotLight 
        position={[10, 15, 10]} 
        angle={0.4} 
        penumbra={1} 
        intensity={3} 
        castShadow 
        shadow-bias={-0.0001}
        color="#e0f7fa" // Cool silver light
      />
      {/* Rim Light for drama */}
      <spotLight 
        position={[-10, 5, -5]} 
        angle={0.5} 
        intensity={2} 
        color="#00ff66" 
      />

      <Environment preset="night" background={false} />
      
      {/* Background */}
      <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={0.5} />

      <group position={[0, -2, 0]}>
        <Tree 
          lightMode={appState.lightMode}
          treeState={appState.treeState}
        />
        
        {/* Only show dust when formed or forming, adds to magic */}
        <FairyDust />
        
        {appState.showSnow && <Snow />}
        
        {/* Floor Reflections */}
        <ContactShadows 
          opacity={0.6} 
          scale={30} 
          blur={3} 
          far={6} 
          resolution={512} 
          color="#000000" 
        />
      </group>

      <Effects />

      <OrbitControls 
        minPolarAngle={Math.PI / 3.5} 
        maxPolarAngle={Math.PI / 1.7}
        enablePan={false}
        minDistance={8}
        maxDistance={20}
        autoRotate={appState.rotationSpeed > 0}
        autoRotateSpeed={appState.rotationSpeed * 2}
      />
    </Canvas>
  );
};
