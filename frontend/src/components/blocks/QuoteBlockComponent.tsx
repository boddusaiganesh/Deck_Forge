import React, { useState, useEffect } from 'react';
import { NodeViewWrapper } from '@tiptap/react';
import { NodeViewProps } from '@tiptap/react';
import { Quote } from 'lucide-react';

export const QuoteBlockComponent: React.FC<NodeViewProps> = ({ node, updateAttributes, selected }) => {
  const [text, setText] = useState(node.attrs.text || '');
  const [attribution, setAttribution] = useState(node.attrs.attribution || '');
  const [style, setStyle] = useState(node.attrs.style || 'simple');

  useEffect(() => {
    setText(node.attrs.text || '');
    setAttribution(node.attrs.attribution || '');
    setStyle(node.attrs.style || 'simple');
  }, [node.attrs.text, node.attrs.attribution, node.attrs.style]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    setText(newText);
    updateAttributes({ text: newText });
  };

  const handleAttributionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newAttribution = e.target.value;
    setAttribution(newAttribution);
    updateAttributes({ attribution: newAttribution });
  };

  const styles = {
    simple: '',
    large: 'text-2xl',
    bordered: 'border-l-4 border-indigo-500 pl-4',
  };

  return (
    <NodeViewWrapper className="block-wrapper">
      <div
        className={`rounded-lg p-6 transition-all ${
          selected ? 'ring-2 ring-indigo-500 bg-surface-light' : 'bg-transparent'
        }`}
      >
        <div className="flex items-center gap-2 mb-4">
          <div className="flex gap-1">
            {['simple', 'large', 'bordered'].map((s) => (
              <button
                key={s}
                onClick={() => setStyle(s)}
                className={`px-3 py-1 rounded text-sm capitalize transition-colors ${
                  style === s
                    ? 'bg-indigo-500 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className={`relative ${styles[style as keyof typeof styles]}`}>
          <Quote className="absolute -left-2 -top-2 text-indigo-500 opacity-20" size={48} />
          <textarea
            value={text}
            onChange={handleTextChange}
            placeholder="Enter your quote..."
            className={`w-full bg-transparent border-none outline-none text-gray-200 placeholder-gray-500 resize-none ${
              style === 'large' ? 'text-2xl font-light italic' : 'text-lg'
            }`}
            rows={3}
          />
          
          {attribution !== undefined && (
            <input
              type="text"
              value={attribution}
              onChange={handleAttributionChange}
              placeholder="— Attribution"
              className="w-full mt-2 bg-transparent border-none outline-none text-gray-400 italic placeholder-gray-500"
            />
          )}
        </div>
      </div>
    </NodeViewWrapper>
  );
};
