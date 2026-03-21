import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { ListBlockComponent } from '../components/blocks/ListBlockComponent';

export const ListBlock = Node.create({
  name: 'listBlock',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      listType: {
        default: 'bullet',
      },
      items: {
        default: [],
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'list-block',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['list-block', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ListBlockComponent);
  },
});
