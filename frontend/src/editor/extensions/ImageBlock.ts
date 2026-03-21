import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { ImageBlockComponent } from '../components/blocks/ImageBlockComponent';

export const ImageBlock = Node.create({
  name: 'imageBlock',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      url: {
        default: '',
      },
      alt: {
        default: '',
      },
      caption: {
        default: '',
      },
      fit: {
        default: 'cover',
      },
      borderRadius: {
        default: '0px',
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'image-block',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['image-block', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ImageBlockComponent);
  },
});
