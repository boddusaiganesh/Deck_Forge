import { useEffect } from 'react';

export function useKeyboardShortcuts(
  shortcuts: Record<string, () => void>,
  options?: { enableOnInput?: boolean }
) {
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
      
      if (!options?.enableOnInput && isInput) return;

      const key = [
        event.ctrlKey && 'ctrl',
        event.metaKey && 'meta',
        event.altKey && 'alt',
        event.shiftKey && 'shift',
        event.key.toLowerCase(),
      ].filter(Boolean).join('+');

      const callback = shortcuts[key] || shortcuts[event.key];
      if (callback) {
        event.preventDefault();
        callback();
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [shortcuts, options?.enableOnInput]);
}

export const DEFAULT_SHORTCUTS = {
  'ctrl+s': 'save',
  'ctrl+z': 'undo',
  'ctrl+shift+z': 'redo',
  'ctrl+d': 'duplicate',
  'ctrl+backspace': 'delete',
  'ctrl+k': 'command',
  'escape': 'deselect',
  'enter': 'select',
  'arrowup': 'navigateUp',
  'arrowdown': 'navigateDown',
  'arrowleft': 'navigateLeft',
  'arrowright': 'navigateRight',
};
