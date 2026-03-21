import React, { useState, useEffect } from 'react';
import { NodeViewWrapper } from '@tiptap/react';
import { NodeViewProps } from '@tiptap/react';
import { MousePointerClick, ExternalLink, Plus, Trash2 } from 'lucide-react';

export const ButtonBlockComponent: React.FC<NodeViewProps> = ({ node, updateAttributes, selected }) => {
  const [buttonText, setButtonText] = useState(node.attrs.buttonText || 'Click me');
  const [buttonUrl, setButtonUrl] = useState(node.attrs.buttonUrl || '');
  const [variant, setVariant] = useState(node.attrs.variant || 'primary');
  const [size, setSize] = useState(node.attrs.size || 'md');
  const [alignment, setAlignment] = useState(node.attrs.alignment || 'center');
  const [isEditing, setIsEditing] = useState(!buttonText);

  useEffect(() => {
    setButtonText(node.attrs.buttonText || 'Click me');
    setButtonUrl(node.attrs.buttonUrl || '');
    setVariant(node.attrs.variant || 'primary');
    setSize(node.attrs.size || 'md');
    setAlignment(node.attrs.alignment || 'center');
    setIsEditing(!buttonText);
  }, [node.attrs.buttonText, node.attrs.buttonUrl, node.attrs.variant, node.attrs.size, node.attrs.alignment]);

  const updateBlock = (updates: Record<string, unknown>) => {
    updateAttributes(updates);
  };

  const handleSave = () => {
    if (buttonText) {
      updateBlock({ buttonText, buttonUrl, variant, size, alignment });
      setIsEditing(false);
    }
  };

  const variantStyles: Record<string, string> = {
    primary: 'bg-indigo-500 hover:bg-indigo-600 text-white',
    secondary: 'bg-gray-700 hover:bg-gray-600 text-white',
    outline: 'bg-transparent border-2 border-indigo-500 text-indigo-500 hover:bg-indigo-500/10',
    ghost: 'bg-transparent hover:bg-gray-800 text-white',
  };

  const sizeStyles: Record<string, string> = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  const alignmentStyles: Record<string, string> = {
    left: 'justify-start',
    center: 'justify-center',
    right: 'justify-end',
  };

  if (isEditing) {
    return (
      <NodeViewWrapper className="block-wrapper">
        <div
          className={`rounded-lg border-2 border-dashed p-6 transition-all ${
            selected
              ? 'border-indigo-500 bg-indigo-500/10'
              : 'border-gray-600 hover:border-gray-500'
          }`}
        >
          <div className="space-y-4 max-w-md mx-auto">
            <div>
              <label className="block text-sm text-gray-400 mb-2 text-left">
                Button Text
              </label>
              <input
                type="text"
                value={buttonText}
                onChange={(e) => setButtonText(e.target.value)}
                placeholder="Click me"
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2 text-left">
                Link URL
              </label>
              <input
                type="text"
                value={buttonUrl}
                onChange={(e) => setButtonUrl(e.target.value)}
                placeholder="https://example.com"
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-sm text-gray-400 mb-2 text-left">Style</label>
                <select
                  value={variant}
                  onChange={(e) => setVariant(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="primary">Primary</option>
                  <option value="secondary">Secondary</option>
                  <option value="outline">Outline</option>
                  <option value="ghost">Ghost</option>
                </select>
              </div>

              <div className="flex-1">
                <label className="block text-sm text-gray-400 mb-2 text-left">Size</label>
                <select
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="sm">Small</option>
                  <option value="md">Medium</option>
                  <option value="lg">Large</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2 text-left">Alignment</label>
              <select
                value={alignment}
                onChange={(e) => setAlignment(e.target.value)}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </div>

            <button
              onClick={handleSave}
              disabled={!buttonText}
              className="w-full px-4 py-3 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Save Button
            </button>
          </div>
        </div>
      </NodeViewWrapper>
    );
  }

  return (
    <NodeViewWrapper className="block-wrapper">
      <div
        className={`flex ${alignmentStyles[alignment]} ${
          selected ? 'ring-2 ring-indigo-500 p-2 -m-2 rounded-lg' : ''
        }`}
      >
        <a
          href={buttonUrl || '#'}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-2 rounded-lg font-medium transition-all ${variantStyles[variant]} ${sizeStyles[size]}`}
          onClick={(e) => {
            if (!buttonUrl) {
              e.preventDefault();
              setIsEditing(true);
            }
          }}
        >
          {buttonText}
          {buttonUrl && <ExternalLink size={16} />}
        </a>
      </div>

      {selected && (
        <div className="mt-2 flex justify-center">
          <button
            onClick={() => setIsEditing(true)}
            className="px-3 py-1 text-sm text-gray-400 hover:text-white transition-colors"
          >
            Edit Button
          </button>
        </div>
      )}
    </NodeViewWrapper>
  );
};
