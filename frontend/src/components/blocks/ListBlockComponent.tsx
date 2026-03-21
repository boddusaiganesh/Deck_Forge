import React, { useState, useEffect, useCallback } from 'react';
import { NodeViewWrapper } from '@tiptap/react';
import { NodeViewProps } from '@tiptap/react';
import { Sparkles, RotateCw, Plus, Trash2 } from 'lucide-react';

interface ListItem {
  text: string;
  icon?: string;
}

export const ListBlockComponent: React.FC<NodeViewProps> = ({ node, updateAttributes, selected, deleteNode }) => {
  const [items, setItems] = useState<ListItem[]>(node.attrs.items || ['']);
  const [listType, setListType] = useState<'bullet' | 'numbered'>(node.attrs.listType || 'bullet');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    setItems(node.attrs.items || ['']);
    setListType(node.attrs.listType || 'bullet');
  }, [node.attrs.items, node.attrs.listType]);

  const updateItems = useCallback((newItems: ListItem[]) => {
    setItems(newItems);
    updateAttributes({ items: newItems });
  }, [updateAttributes]);

  const handleItemChange = (index: number, value: string) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], text: value };
    updateItems(newItems);
  };

  const handleAddItem = () => {
    const newItems = [...items, { text: '' }];
    updateItems(newItems);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    const newItems = items.filter((_, i) => i !== index);
    updateItems(newItems);
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const newItems = [...items];
      newItems.splice(index + 1, 0, { text: '' });
      updateItems(newItems);
      setTimeout(() => {
        const inputs = document.querySelectorAll('[data-list-input]');
        if (inputs[index + 1]) {
          (inputs[index + 1] as HTMLInputElement).focus();
        }
      }, 0);
    }
    if (e.key === 'Backspace' && items[index].text === '' && items.length > 1) {
      e.preventDefault();
      handleRemoveItem(index);
    }
  };

  return (
    <NodeViewWrapper className="block-wrapper">
      <div
        className={`rounded-lg p-4 transition-all ${
          selected ? 'ring-2 ring-indigo-500 bg-surface-light' : 'bg-transparent'
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex gap-2">
            <button
              onClick={() => setListType('bullet')}
              className={`px-3 py-1 rounded text-sm transition-colors ${
                listType === 'bullet'
                  ? 'bg-indigo-500 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Bullets
            </button>
            <button
              onClick={() => setListType('numbered')}
              className={`px-3 py-1 rounded text-sm transition-colors ${
                listType === 'numbered'
                  ? 'bg-indigo-500 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Numbers
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {items.map((item, index) => (
            <div key={index} className="flex items-center gap-2 group">
              <div className="w-6 h-6 flex items-center justify-center flex-shrink-0">
                {listType === 'bullet' ? (
                  <div className="w-2 h-2 rounded-full bg-indigo-500" />
                ) : (
                  <span className="text-sm text-gray-400">{index + 1}.</span>
                )}
              </div>
              <input
                type="text"
                data-list-input
                value={item.text}
                onChange={(e) => handleItemChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                placeholder="Type something..."
                className="flex-1 bg-transparent border-none outline-none text-gray-200 placeholder-gray-500"
              />
              {items.length > 1 && (
                <button
                  onClick={() => handleRemoveItem(index)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-gray-500 hover:text-red-400"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))}
        </div>

        <button
          onClick={handleAddItem}
          className="flex items-center gap-2 mt-3 text-gray-400 hover:text-white transition-colors"
        >
          <Plus size={16} />
          <span className="text-sm">Add item</span>
        </button>
      </div>
    </NodeViewWrapper>
  );
};
