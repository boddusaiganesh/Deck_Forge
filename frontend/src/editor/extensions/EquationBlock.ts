import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { EquationBlockComponent } from '../components/blocks/EquationBlockComponent';

export const EquationBlock = Node.create({
  name: 'equationBlock',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      latex: { default: '' },
      displayMode: { default: true },
    };
  },

  parseHTML() {
    return [{ tag: 'equation-block' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['equation-block', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(EquationBlockComponent);
  },
});
