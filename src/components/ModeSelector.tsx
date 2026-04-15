import React from 'react';
import { motion } from 'motion/react';
import { Mode } from '../types';
import { Brain, Heart, ShieldCheck, MessageSquare, Zap } from 'lucide-react';
import { cn } from '../lib/utils';

interface ModeSelectorProps {
  currentMode: Mode;
  onModeChange: (mode: Mode) => void;
}

const modes: { id: Mode; label: string; icon: React.ReactNode; description: string }[] = [
  { 
    id: 'GENERAL', 
    label: 'General', 
    icon: <MessageSquare size={18} />, 
    description: 'A balanced conversation with your future self.' 
  },
  { 
    id: 'SIMULATION', 
    label: 'Simulation', 
    icon: <Zap size={18} />, 
    description: 'Predict your future based on current habits.' 
  },
  { 
    id: 'DECISION', 
    label: 'Decision', 
    icon: <Brain size={18} />, 
    description: 'Analyze paths and get a recommendation.' 
  },
  { 
    id: 'MOTIVATION', 
    label: 'Motivation', 
    icon: <Heart size={18} />, 
    description: 'Very motivational, fun, and high-energy encouragement!' 
  },
  { 
    id: 'STRICT', 
    label: 'Strict', 
    icon: <ShieldCheck size={18} />, 
    description: 'Direct, tough, and focused on discipline.' 
  },
];

export default function ModeSelector({ currentMode, onModeChange }: ModeSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2 p-4">
      {modes.map((mode) => (
        <motion.button
          key={mode.id}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onModeChange(mode.id)}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300",
            currentMode === mode.id 
              ? "bg-orange-500 text-white shadow-lg shadow-orange-500/20" 
              : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
          )}
          title={mode.description}
        >
          {mode.icon}
          {mode.label}
        </motion.button>
      ))}
    </div>
  );
}
