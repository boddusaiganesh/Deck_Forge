import React from 'react';
import { motion } from 'framer-motion';
import { X, Keyboard } from 'lucide-react';

const SHORTCUTS = [
  {
    category: 'Navigation',
    items: [
      { keys: ['←', '→'], description: 'Navigate between slides' },
      { keys: ['↑', '↓'], description: 'Navigate between blocks' },
      { keys: ['Enter'], description: 'Edit selected block' },
      { keys: ['Esc'], description: 'Deselect / Close panel' },
    ],
  },
  {
    category: 'Editing',
    items: [
      { keys: ['Ctrl', 'Z'], description: 'Undo' },
      { keys: ['Ctrl', 'Shift', 'Z'], description: 'Redo' },
      { keys: ['Ctrl', 'S'], description: 'Save' },
      { keys: ['Ctrl', 'D'], description: 'Duplicate card' },
      { keys: ['Ctrl', '/'], description: 'Slash command menu' },
      { keys: ['/'], description: 'Open block menu' },
    ],
  },
  {
    category: 'Blocks',
    items: [
      { keys: ['Ctrl', 'Alt', 'H'], description: 'Heading' },
      { keys: ['Ctrl', 'Alt', 'B'], description: 'Bold' },
      { keys: ['Ctrl', 'Alt', 'I'], description: 'Italic' },
      { keys: ['Ctrl', 'Alt', 'U'], description: 'Underline' },
    ],
  },
  {
    category: 'Presentation',
    items: [
      { keys: ['F'], description: 'Start presentation' },
      { keys: ['Esc'], description: 'Exit presentation' },
      { keys: ['Space'], description: 'Next slide' },
      { keys: ['Backspace'], description: 'Previous slide' },
      { keys: ['N'], description: 'Toggle speaker notes' },
    ],
  },
  {
    category: 'AI',
    items: [
      { keys: ['Ctrl', 'K'], description: 'Open AI panel' },
      { keys: ['Ctrl', 'Shift', 'G'], description: 'Generate with AI' },
    ],
  },
];

export default function KeyboardShortcutsOverlay({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-gray-900 border border-white/10 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
              <Keyboard className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">Keyboard Shortcuts</h2>
              <p className="text-sm text-white/60">Press ? to toggle this overlay</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-white/60 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(80vh-80px)]">
          <div className="grid gap-6 md:grid-cols-2">
            {SHORTCUTS.map((section) => (
              <div key={section.category}>
                <h3 className="text-sm font-medium text-white/40 uppercase tracking-wider mb-3">
                  {section.category}
                </h3>
                <div className="space-y-2">
                  {section.items.map((shortcut, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm text-white/80">{shortcut.description}</span>
                      <div className="flex items-center gap-1">
                        {shortcut.keys.map((key, keyIndex) => (
                          <React.Fragment key={keyIndex}>
                            <kbd className="px-2 py-1 bg-gray-800 border border-white/10 rounded text-xs text-white font-mono">
                              {key}
                            </kbd>
                            {keyIndex < shortcut.keys.length - 1 && (
                              <span className="text-white/40 text-xs">+</span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
