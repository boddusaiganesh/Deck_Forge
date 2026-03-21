import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { QuoteBlockComponent } from '../components/blocks/QuoteBlockComponent';

export const QuoteBlock = Node.create({
  name: 'quoteBlock',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      text: {
        default: '',
      },
      attribution: {
        default: '',
      },
      style: {
        default: 'simple',
      },
    };
  },

  parseHTML() {
    return [{ tag: 'quote-block' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['quote-block', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(QuoteBlockComponent);
  },
});
