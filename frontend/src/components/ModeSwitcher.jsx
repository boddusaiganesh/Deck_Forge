// frontend/src/components/ModeSwitcher.jsx
// Mode Switcher between Template and Code modes

import React from 'react';
import { motion } from 'framer-motion';
import { Layout, Code2, Sparkles, Layers } from 'lucide-react';

const modes = [
  {
    id: 'template',
    name: 'Template',
    icon: Layout,
    description: 'Fast • Professional • Consistent',
    color: 'from-indigo-600 to-purple-700',
  },
  {
    id: 'code',
    name: 'Code',
    icon: Code2,
    description: 'Creative • Custom • Unlimited',
    color: 'from-pink-600 to-rose-700',
  },
];

function ModeSwitcher({ currentMode, onModeChange, disabled }) {
  return (
    <div className="flex items-center gap-2 p-1 bg-white/5 rounded-xl border border-white/10">
      {modes.map((mode) => {
        const Icon = mode.icon;
        const isActive = currentMode === mode.id;

        return (
          <button
            key={mode.id}
            onClick={() => !disabled && onModeChange(mode.id)}
            disabled={disabled}
            className={`relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              disabled ? 'opacity-50 cursor-not-allowed' : ''
            } ${isActive ? 'text-white' : 'text-white/60 hover:text-white'}`}
          >
            {isActive && (
              <motion.div
                layoutId="activeMode"
                className={`absolute inset-0 bg-gradient-to-r ${mode.color} rounded-lg`}
                transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              <Icon size={16} />
              {mode.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default ModeSwitcher;
