import React, { useState, useEffect } from 'react';
import { NodeViewWrapper } from '@tiptap/react';
import { NodeViewProps } from '@tiptap/react';

export const TextBlockComponent: React.FC<NodeViewProps> = ({ node, updateAttributes, selected }) => {
  const [html, setHtml] = useState(node.attrs.html || '<p></p>');

  useEffect(() => {
    setHtml(node.attrs.html || '<p></p>');
  }, [node.attrs.html]);

  const handleBlur = () => {
    updateAttributes({ html });
  };

  return (
    <NodeViewWrapper className="block-wrapper">
      <div
        className={`rounded-lg p-4 transition-all ${
          selected ? 'ring-2 ring-indigo-500 bg-surface-light' : 'bg-transparent'
        }`}
      >
        <textarea
          value={html}
          onChange={(e) => setHtml(e.target.value)}
          onBlur={handleBlur}
          placeholder="Type your text here..."
          className="w-full min-h-[100px] bg-transparent border-none outline-none text-gray-200 placeholder-gray-500 resize-y"
        />
      </div>
    </NodeViewWrapper>
  );
};
