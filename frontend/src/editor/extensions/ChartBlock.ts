import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { ChartBlockComponent } from '../components/blocks/ChartBlockComponent';

export const ChartBlock = Node.create({
  name: 'chartBlock',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      chartType: { default: 'bar' },
      data: { default: { labels: [], datasets: [] } },
      options: { default: { showLegend: true, showGrid: true } },
    };
  },

  parseHTML() {
    return [{ tag: 'chart-block' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['chart-block', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ChartBlockComponent);
  },
});
