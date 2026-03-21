import React, { useState, useEffect } from 'react';
import { NodeViewWrapper } from '@tiptap/react';
import { NodeViewProps } from '@tiptap/react';
import { Minus } from 'lucide-react';

export const SpacerBlockComponent: React.FC<NodeViewProps> = ({ node, updateAttributes, selected }) => {
  const [height, setHeight] = useState(node.attrs.height || 48);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    setHeight(node.attrs.height || 48);
  }, [node.attrs.height]);

  const updateBlock = (updates: Record<string, unknown>) => {
    updateAttributes(updates);
  };

  const heightOptions = [16, 24, 32, 48, 64, 96, 128];

  return (
    <NodeViewWrapper className="block-wrapper">
      <div
        className={`relative transition-all ${
          selected ? 'ring-2 ring-indigo-500 rounded p-2 -m-2' : ''
        }`}
        style={{ height: `${height}px` }}
        onClick={() => selected && setIsEditing(true)}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex items-center gap-2 text-gray-600">
            <Minus size={12} />
            <span className="text-xs">{height}px</span>
            <Minus size={12} />
          </div>
        </div>

        {selected && (
          <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 rounded-lg shadow-lg p-2 z-10">
            <div className="flex gap-1">
              {heightOptions.map((h) => (
                <button
                  key={h}
                  onClick={() => {
                    setHeight(h);
                    updateBlock({ height: h });
                  }}
                  className={`px-2 py-1 text-xs rounded transition-colors ${
                    height === h
                      ? 'bg-indigo-500 text-white'
                      : 'text-gray-400 hover:bg-gray-700'
                  }`}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </NodeViewWrapper>
  );
};
