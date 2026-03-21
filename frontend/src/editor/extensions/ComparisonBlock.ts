import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { ComparisonBlockComponent } from '../components/blocks/ComparisonBlockComponent';

export const ComparisonBlock = Node.create({
  name: 'comparisonBlock',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      columns: { default: [] },
    };
  },

  parseHTML() {
    return [{ tag: 'comparison-block' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['comparison-block', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ComparisonBlockComponent);
  },
});
