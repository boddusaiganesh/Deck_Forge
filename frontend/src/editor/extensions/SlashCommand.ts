import { Extension } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';

export interface SlashCommandItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  command: (editor: any) => void;
}

export interface SlashCommandOptions {
  commands: SlashCommandItem[];
  onOpen?: (props: { clientRect: () => DOMRect | null; query: string }) => void;
  onClose?: () => void;
  onUpdate?: (props: { clientRect: () => DOMRect | null; query: string }) => void;
}

export const SlashCommandPluginKey = new PluginKey('slashCommand');

export const SlashCommandExtension = Extension.create<SlashCommandOptions>({
  name: 'slashCommand',

  addOptions() {
    return {
      commands: [],
      onOpen: () => {},
      onClose: () => {},
      onUpdate: () => {},
    };
  },

  addProseMirrorPlugins() {
    const options = this.options;

    return [
      new Plugin({
        key: SlashCommandPluginKey,
        props: {
          handleKeyDown: (view, event) => {
            if (event.key === '/') {
              const { from } = view.state.selection;
              const $from = view.state.doc.resolve(from);
              
              if ($from.parent.type.name === 'paragraph' && $from.parent.textContent === '') {
                setTimeout(() => {
                  const coords = view.coordsAtPos(from);
                  options.onOpen?.({
                    clientRect: () => {
                      return {
                        top: coords.top,
                        left: coords.left,
                        bottom: coords.bottom,
                        right: coords.right,
                        width: 0,
                        height: 0,
                        x: coords.left,
                        y: coords.top,
                      } as DOMRect;
                    },
                    query: '',
                  });
                }, 0);
              }
            }
            
            if (event.key === 'Escape') {
              options.onClose?.();
            }
            
            return false;
          },
        },
      }),
    ];
  },
});

export default SlashCommandExtension;
