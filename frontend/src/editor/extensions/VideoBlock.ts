import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { VideoBlockComponent } from '../../components/blocks/VideoBlockComponent';

export const VideoBlock = Node.create({
  name: 'videoBlock',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      videoUrl: { default: '' },
      videoProvider: { default: 'youtube' },
      aspectRatio: { default: '16:9' },
    };
  },

  parseHTML() {
    return [{ tag: 'video-block' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['video-block', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(VideoBlockComponent);
  },
});
