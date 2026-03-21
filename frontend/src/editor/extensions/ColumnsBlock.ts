import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { ColumnsBlockComponent } from '../components/blocks/ColumnsBlockComponent';

export const ColumnsBlock = Node.create({
  name: 'columnsBlock',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      columns: { default: [] },
      columnCount: { default: 2 },
    };
  },

  parseHTML() {
    return [{ tag: 'columns-block' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['columns-block', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ColumnsBlockComponent);
  },
});
