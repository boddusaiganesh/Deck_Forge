import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { TableBlockComponent } from '../components/blocks/TableBlockComponent';

export const TableBlock = Node.create({
  name: 'tableBlock',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      headers: { default: [] },
      rows: { default: [] },
      striped: { default: true },
      bordered: { default: false },
    };
  },

  parseHTML() {
    return [{ tag: 'table-block' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['table-block', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(TableBlockComponent);
  },
});
