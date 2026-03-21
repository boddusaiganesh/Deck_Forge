import React, { useState, useEffect } from 'react';
import { NodeViewWrapper } from '@tiptap/react';
import { NodeViewProps } from '@tiptap/react';

export const HeadingBlockComponent: React.FC<NodeViewProps> = ({ node, updateAttributes, selected }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(node.attrs.text || '');
  const [level, setLevel] = useState(node.attrs.level || 1);
  const [subtitle, setSubtitle] = useState(node.attrs.subtitle || '');

  useEffect(() => {
    setText(node.attrs.text || '');
    setLevel(node.attrs.level || 1);
    setSubtitle(node.attrs.subtitle || '');
  }, [node.attrs.text, node.attrs.level, node.attrs.subtitle]);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newText = e.target.value;
    setText(newText);
    updateAttributes({ text: newText });
  };

  const handleLevelChange = (newLevel: number) => {
    setLevel(newLevel);
    updateAttributes({ level: newLevel });
  };

  const handleSubtitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSubtitle = e.target.value;
    setSubtitle(newSubtitle);
    updateAttributes({ subtitle: newSubtitle });
  };

  const fontSizes = {
    1: 'text-4xl md:text-5xl',
    2: 'text-3xl md:text-4xl',
    3: 'text-2xl md:text-3xl',
    4: 'text-xl md:text-2xl',
  };

  return (
    <NodeViewWrapper className="block-wrapper">
      <div
        className={`rounded-lg p-4 transition-all ${
          selected ? 'ring-2 ring-indigo-500 bg-surface-light' : 'bg-transparent'
        }`}
      >
        <div className="flex items-center gap-2 mb-2">
          <div className="flex gap-1">
            {[1, 2, 3, 4].map((lvl) => (
              <button
                key={lvl}
                onClick={() => handleLevelChange(lvl)}
                className={`w-8 h-8 rounded text-sm font-medium transition-colors ${
                  level === lvl
                    ? 'bg-indigo-500 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                H{lvl}
              </button>
            ))}
          </div>
        </div>

        <input
          type="text"
          value={text}
          onChange={handleTextChange}
          placeholder="Enter heading..."
          className={`w-full bg-transparent border-none outline-none text-white font-bold ${fontSizes[level as keyof typeof fontSizes]} placeholder-gray-500`}
        />

        {subtitle && (
          <input
            type="text"
            value={subtitle}
            onChange={handleSubtitleChange}
            placeholder="Subtitle (optional)"
            className="w-full mt-2 bg-transparent border-none outline-none text-gray-400 text-lg placeholder-gray-500"
          />
        )}
      </div>
    </NodeViewWrapper>
  );
};
