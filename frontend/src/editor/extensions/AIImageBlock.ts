import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { AIImageBlockComponent } from '../../components/blocks/AIImageBlockComponent';

export const AIImageBlock = Node.create({
  name: 'aiImageBlock',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      prompt: { default: '' },
      imageUrl: { default: '' },
      revisedPrompt: { default: '' },
      source: { default: 'ai_generated' },
      style: { default: 'realistic' },
      size: { default: '1024x1024' },
    };
  },

  parseHTML() {
    return [{ tag: 'ai-image-block' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['ai-image-block', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(AIImageBlockComponent);
  },
});
