import React from 'react';
import { EffectComposer, Bloom, Vignette, Noise, ToneMapping } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';

export const Effects: React.FC = () => {
  return (
    <EffectComposer disableNormalPass>
      {/* High intensity bloom for the lights */}
      <Bloom 
        luminanceThreshold={1.1} // Only very bright things glow
        mipmapBlur 
        intensity={0.8} 
        radius={0.6}
      />
      {/* Subtle bloom for general atmosphere */}
      <Bloom 
        luminanceThreshold={0.5}
        mipmapBlur 
        intensity={0.2} 
        radius={0.4}
      />
      <Noise opacity={0.05} blendFunction={BlendFunction.OVERLAY} />
      <Vignette eskil={false} offset={0.1} darkness={0.6} />
      <ToneMapping />
    </EffectComposer>
  );
};