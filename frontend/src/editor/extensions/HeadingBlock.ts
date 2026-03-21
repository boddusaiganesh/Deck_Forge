import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { HeadingBlockComponent } from '../components/blocks/HeadingBlockComponent';

export const HeadingBlock = Node.create({
  name: 'headingBlock',
  group: 'block',
  content: 'block+',

  addAttributes() {
    return {
      level: {
        default: 1,
      },
      text: {
        default: '',
      },
      subtitle: {
        default: '',
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'heading-block',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['heading-block', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(HeadingBlockComponent);
  },

  addKeyboardShortcuts() {
    return {
      'Mod-Alt-1': () => this.editor.commands.updateAttributes({ level: 1 }),
      'Mod-Alt-2': () => this.editor.commands.updateAttributes({ level: 2 }),
      'Mod-Alt-3': () => this.editor.commands.updateAttributes({ level: 3 }),
    };
  },
});
