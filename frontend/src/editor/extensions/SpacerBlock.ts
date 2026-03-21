import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { SpacerBlockComponent } from '../../components/blocks/SpacerBlockComponent';

export const SpacerBlock = Node.create({
  name: 'spacerBlock',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      height: { default: 48 },
    };
  },

  parseHTML() {
    return [{ tag: 'spacer-block' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['spacer-block', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(SpacerBlockComponent);
  },
});
