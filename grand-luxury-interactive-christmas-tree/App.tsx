import React, { useState } from 'react';
import { Scene } from './components/Scene';
import { AppState, LightMode, TreeState } from './types';
import { Snowflake, Lightbulb, Pause, Play, Sparkles, Zap, Palette } from 'lucide-react';

export default function App() {
  const [state, setState] = useState<AppState>({
    lightMode: LightMode.WARM,
    rotationSpeed: 0.3,
    showSnow: true,
    treeState: TreeState.FORMED,
  });

  const toggleSnow = () => setState(s => ({ ...s, showSnow: !s.showSnow }));
  
  const cycleLights = () => {
    setState(s => {
      const modes = Object.values(LightMode);
      const currentIndex = modes.indexOf(s.lightMode);
      const nextIndex = (currentIndex + 1) % modes.length;
      return { ...s, lightMode: modes[nextIndex] };
    });
  };

  const toggleRotation = () => {
    setState(s => ({ ...s, rotationSpeed: s.rotationSpeed === 0 ? 0.3 : 0 }));
  };

  const toggleTreeState = () => {
    setState(s => ({
      ...s,
      treeState: s.treeState === TreeState.FORMED ? TreeState.CHAOS : TreeState.FORMED
    }));
  };

  return (
    <div className="relative w-full h-full bg-black select-none">
      <Scene appState={state} />
      
      {/* UI Overlay - Floating Control Bar */}
      <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 flex items-center gap-4 px-6 py-4 rounded-2xl bg-black/20 backdrop-blur-md border border-white/10 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
        
        {/* Toggle Chaos/Formed */}
        <ControlButton 
          onClick={toggleTreeState} 
          active={state.treeState === TreeState.FORMED}
          label="Assemble"
        >
           {state.treeState === TreeState.FORMED ? <Sparkles size={22} className="text-yellow-200" /> : <Zap size={22} />}
        </ControlButton>

        <div className="w-px h-6 bg-white/10 mx-1" />

        <ControlButton 
          onClick={cycleLights} 
          active={state.lightMode !== LightMode.OFF}
          label="Light Mode"
        >
          {state.lightMode === LightMode.MULTI ? <Palette size={22} /> : <Lightbulb size={22} />}
        </ControlButton>

        <ControlButton 
          onClick={toggleSnow} 
          active={state.showSnow}
          label="Snow"
        >
          <Snowflake size={22} />
        </ControlButton>

        <ControlButton 
          onClick={toggleRotation} 
          active={state.rotationSpeed > 0}
          label="Auto Rotate"
        >
           {state.rotationSpeed > 0 ? <Play size={22} /> : <Pause size={22} />}
        </ControlButton>

      </div>
    </div>
  );
}

interface ControlButtonProps {
  onClick: () => void;
  active: boolean;
  children: React.ReactNode;
  label: string;
}

const ControlButton: React.FC<ControlButtonProps> = ({ onClick, active, children, label }) => {
  return (
    <button
      onClick={onClick}
      className={`
        relative flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-300 ease-out
        ${active 
          ? 'bg-emerald-900/60 text-emerald-100 border-emerald-400/30 shadow-[0_0_15px_rgba(16,185,129,0.2)]' 
          : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border-transparent'
        }
        border
        hover:scale-105 active:scale-95
      `}
      title={label} // Tooltip only, no text on screen
    >
      {children}
    </button>
  );
};
