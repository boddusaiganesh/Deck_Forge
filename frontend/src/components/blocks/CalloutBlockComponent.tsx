import React, { useState, useEffect } from 'react';
import { NodeViewWrapper } from '@tiptap/react';
import { NodeViewProps } from '@tiptap/react';
import { Info, AlertTriangle, CheckCircle, AlertCircle, Lightbulb, Plus, Trash2 } from 'lucide-react';

const icons = {
  info: Info,
  warning: AlertTriangle,
  success: CheckCircle,
  error: AlertCircle,
  tip: Lightbulb,
};

const colorClasses = {
  info: 'bg-blue-500/20 border-blue-500 text-blue-400',
  warning: 'bg-yellow-500/20 border-yellow-500 text-yellow-400',
  success: 'bg-green-500/20 border-green-500 text-green-400',
  error: 'bg-red-500/20 border-red-500 text-red-400',
  tip: 'bg-purple-500/20 border-purple-500 text-purple-400',
};

export const CalloutBlockComponent: React.FC<NodeViewProps> = ({ node, updateAttributes, selected }) => {
  const [variant, setVariant] = useState(node.attrs.variant || 'info');
  const [title, setTitle] = useState(node.attrs.title || '');
  const [text, setText] = useState(node.attrs.text || '');

  useEffect(() => {
    setVariant(node.attrs.variant || 'info');
    setTitle(node.attrs.title || '');
    setText(node.attrs.text || '');
  }, [node.attrs.variant, node.attrs.title, node.attrs.text]);

  const Icon = icons[variant as keyof typeof icons] || Info;
  const colors = colorClasses[variant as keyof typeof colorClasses] || colorClasses.info;

  return (
    <NodeViewWrapper className="block-wrapper">
      <div
        className={`rounded-lg p-4 transition-all ${
          selected ? 'ring-2 ring-indigo-500 bg-surface-light' : 'bg-transparent'
        }`}
      >
        <div className="flex items-center gap-2 mb-3">
          {(['info', 'warning', 'success', 'error', 'tip'] as const).map((v) => {
            const IconComponent = icons[v];
            return (
              <button
                key={v}
                onClick={() => setVariant(v)}
                className={`w-8 h-8 rounded flex items-center justify-center transition-colors ${
                  variant === v
                    ? colorClasses[v]
                    : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                }`}
              >
                <IconComponent size={16} />
              </button>
            );
          })}
        </div>

        <div className={`rounded-lg p-4 border ${colors}`}>
          <div className="flex items-start gap-3">
            <Icon className="flex-shrink-0 mt-1" size={20} />
            <div className="flex-1">
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  updateAttributes({ title: e.target.value });
                }}
                placeholder="Title (optional)"
                className="w-full bg-transparent border-none outline-none font-semibold placeholder-gray-400 mb-2"
              />
              <textarea
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  updateAttributes({ text: e.target.value });
                }}
                placeholder="Callout content..."
                rows={2}
                className="w-full bg-transparent border-none outline-none placeholder-gray-400 resize-none"
              />
            </div>
          </div>
        </div>
      </div>
    </NodeViewWrapper>
  );
};
