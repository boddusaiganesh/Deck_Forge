import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { DividerBlockComponent } from '../components/blocks/DividerBlockComponent';

export const DividerBlock = Node.create({
  name: 'dividerBlock',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      style: { default: 'solid' },
    };
  },

  parseHTML() {
    return [{ tag: 'divider-block' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['divider-block', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(DividerBlockComponent);
  },
});
