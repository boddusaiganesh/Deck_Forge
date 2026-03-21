import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { StatBlockComponent } from '../components/blocks/StatBlockComponent';

export const StatBlock = Node.create({
  name: 'statBlock',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      stats: {
        default: [],
      },
    };
  },

  parseHTML() {
    return [{ tag: 'stat-block' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['stat-block', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(StatBlockComponent);
  },
});
