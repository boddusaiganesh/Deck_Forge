import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { EmbedBlockComponent } from '../components/blocks/EmbedBlockComponent';

export const EmbedBlock = Node.create({
  name: 'embedBlock',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      url: { default: '' },
      embedType: { default: 'generic' },
      aspectRatio: { default: '16:9' },
    };
  },

  parseHTML() {
    return [{ tag: 'embed-block' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['embed-block', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(EmbedBlockComponent);
  },
});
