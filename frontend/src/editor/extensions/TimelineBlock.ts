import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { TimelineBlockComponent } from '../components/blocks/TimelineBlockComponent';

export const TimelineBlock = Node.create({
  name: 'timelineBlock',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      items: { default: [] },
      orientation: { default: 'horizontal' },
    };
  },

  parseHTML() {
    return [{ tag: 'timeline-block' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['timeline-block', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(TimelineBlockComponent);
  },
});
