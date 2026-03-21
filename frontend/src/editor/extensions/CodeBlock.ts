import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { CodeBlockComponent } from '../components/blocks/CodeBlockComponent';

export const CodeBlock = Node.create({
  name: 'codeBlock',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      language: { default: 'javascript' },
      code: { default: '' },
      showLineNumbers: { default: true },
    };
  },

  parseHTML() {
    return [{ tag: 'code-block' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['code-block', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(CodeBlockComponent);
  },
});
