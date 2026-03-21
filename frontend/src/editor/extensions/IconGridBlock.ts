import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { IconGridBlockComponent } from '../../components/blocks/IconGridBlockComponent';

export const IconGridBlock = Node.create({
  name: 'iconGridBlock',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      items: { default: [] },
      columns: { default: 4 },
    };
  },

  parseHTML() {
    return [{ tag: 'icon-grid-block' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['icon-grid-block', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(IconGridBlockComponent);
  },
});
