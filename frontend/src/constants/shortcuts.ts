import type { UserPreferences } from '../types';

export const DEFAULT_SHORTCUTS = [
  { id: 'save', keys: ['⌘', 'S'], action: 'Save', scope: 'global' },
  { id: 'undo', keys: ['⌘', 'Z'], action: 'Undo', scope: 'global' },
  { id: 'redo', keys: ['⌘', '⇧', 'Z'], action: 'Redo', scope: 'global' },
  { id: 'newDeck', keys: ['⌘', 'N'], action: 'New Deck', scope: 'global' },
  { id: 'search', keys: ['⌘', 'K'], action: 'Search', scope: 'global' },
  { id: 'bold', keys: ['⌘', 'B'], action: 'Bold', scope: 'editor' },
  { id: 'italic', keys: ['⌘', 'I'], action: 'Italic', scope: 'editor' },
  { id: 'underline', keys: ['⌘', 'U'], action: 'Underline', scope: 'editor' },
  { id: 'heading1', keys: ['⌘', '⌥', '1'], action: 'Heading 1', scope: 'editor' },
  { id: 'heading2', keys: ['⌘', '⌥', '2'], action: 'Heading 2', scope: 'editor' },
  { id: 'heading3', keys: ['⌘', '⌥', '3'], action: 'Heading 3', scope: 'editor' },
  { id: 'bullet', keys: ['⌘', '⇧', '8'], action: 'Bullet List', scope: 'editor' },
  { id: 'numbered', keys: ['⌘', '⇧', '7'], action: 'Numbered List', scope: 'editor' },
  { id: 'quote', keys: ['⌘', '⇧', '.'], action: 'Quote', scope: 'editor' },
  { id: 'code', keys: ['⌘', '⌥', 'C'], action: 'Code', scope: 'editor' },
  { id: 'link', keys: ['⌘', 'K'], action: 'Insert Link', scope: 'editor' },
  { id: 'image', keys: ['⌘', '⇧', 'I'], action: 'Insert Image', scope: 'editor' },
  { id: 'ai', keys: ['⌘', 'L'], action: 'AI Assistant', scope: 'editor' },
  { id: 'nextSlide', keys: ['→', 'Space'], action: 'Next Slide', scope: 'presentation' },
  { id: 'prevSlide', keys: ['←', 'Backspace'], action: 'Previous Slide', scope: 'presentation' },
  { id: 'firstSlide', keys: ['Home'], action: 'First Slide', scope: 'presentation' },
  { id: 'lastSlide', keys: ['End'], action: 'Last Slide', scope: 'presentation' },
  { id: 'exit', keys: ['Esc'], action: 'Exit Presentation', scope: 'presentation' },
  { id: 'present', keys: ['⌘', '↵'], action: 'Start Presentation', scope: 'deck' },
];

export const KEYBOARD_SHORTCUTS: Record<string, string> = {
  'mod+s': 'Save',
  'mod+z': 'Undo',
  'mod+shift+z': 'Redo',
  'mod+n': 'New Deck',
  'mod+k': 'Search',
  'mod+b': 'Bold',
  'mod+i': 'Italic',
  'mod+u': 'Underline',
  'mod+alt+1': 'Heading 1',
  'mod+alt+2': 'Heading 2',
  'mod+alt+3': 'Heading 3',
  'mod+shift+8': 'Bullet List',
  'mod+shift+7': 'Numbered List',
  'mod+shift+.': 'Quote',
  'mod+alt+c': 'Code',
  'mod+enter': 'Present',
  'escape': 'Exit',
};

export const isMac = typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform);

export const formatShortcut = (keys: string[]): string => {
  return keys.map(key => {
    if (isMac) {
      const macKeys: Record<string, string> = {
        'mod': '⌘',
        'shift': '⇧',
        'alt': '⌥',
        'ctrl': '⌃',
        'enter': '↵',
        'backspace': '⌫',
        'escape': 'Esc',
        'space': 'Space',
        '→': '→',
        '←': '←',
        '↑': '↑',
        '↓': '↓',
      };
      return macKeys[key] || key.toUpperCase();
    }
    return key;
  }).join(isMac ? '' : '+');
};

export const DEFAULT_PREFERENCES: UserPreferences = {
  default_theme: 'midnight',
  default_model: 'gpt-4',
  default_audience: 'general',
  keyboard_shortcuts: true,
  auto_save: true,
  language: 'en',
};
