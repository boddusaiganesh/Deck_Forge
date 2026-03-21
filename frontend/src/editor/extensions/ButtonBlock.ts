import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { ButtonBlockComponent } from '../../components/blocks/ButtonBlockComponent';

export const ButtonBlock = Node.create({
  name: 'buttonBlock',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      buttonText: { default: 'Click me' },
      buttonUrl: { default: '' },
      variant: { default: 'primary' },
      size: { default: 'md' },
      alignment: { default: 'center' },
    };
  },

  parseHTML() {
    return [{ tag: 'button-block' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['button-block', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ButtonBlockComponent);
  },
});
