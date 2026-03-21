import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { TextBlockComponent } from '../components/blocks/TextBlockComponent';

export const TextBlock = Node.create({
  name: 'textBlock',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      html: {
        default: '<p></p>',
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'text-block',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['text-block', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(TextBlockComponent);
  },
});
