import React, { useState, useEffect, useCallback } from 'react';
import { NodeViewWrapper } from '@tiptap/react';
import { NodeViewProps } from '@tiptap/react';
import { Plus, Trash2, GripVertical } from 'lucide-react';

interface TimelineItem {
  date: string;
  title: string;
  description: string;
  icon?: string;
}

export const TimelineBlockComponent: React.FC<NodeViewProps> = ({ node, updateAttributes, selected }) => {
  const [items, setItems] = useState<TimelineItem[]>(node.attrs.items || [
    { date: '2024', title: 'Event', description: 'Description' }
  ]);
  const [orientation, setOrientation] = useState<'horizontal' | 'vertical'>(node.attrs.orientation || 'horizontal');

  useEffect(() => {
    setItems(node.attrs.items || [
      { date: '2024', title: 'Event', description: 'Description' }
    ]);
    setOrientation(node.attrs.orientation || 'horizontal');
  }, [node.attrs.items, node.attrs.orientation]);

  const updateItems = useCallback((newItems: TimelineItem[]) => {
    setItems(newItems);
    updateAttributes({ items: newItems });
  }, [updateAttributes]);

  const handleItemChange = (index: number, field: keyof TimelineItem, value: string) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    updateItems(newItems);
  };

  const handleAddItem = () => {
    const newItems = [...items, { date: '', title: '', description: '' }];
    updateItems(newItems);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    const newItems = items.filter((_, i) => i !== index);
    updateItems(newItems);
  };

  return (
    <NodeViewWrapper className="block-wrapper">
      <div
        className={`rounded-lg p-4 transition-all ${
          selected ? 'ring-2 ring-indigo-500 bg-surface-light' : 'bg-transparent'
        }`}
      >
        <div className="flex items-center gap-2 mb-4">
          <div className="flex gap-1">
            <button
              onClick={() => setOrientation('horizontal')}
              className={`px-3 py-1 rounded text-sm transition-colors ${
                orientation === 'horizontal'
                  ? 'bg-indigo-500 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Horizontal
            </button>
            <button
              onClick={() => setOrientation('vertical')}
              className={`px-3 py-1 rounded text-sm transition-colors ${
                orientation === 'vertical'
                  ? 'bg-indigo-500 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Vertical
            </button>
          </div>
        </div>

        <div className={`flex ${orientation === 'horizontal' ? 'flex-row gap-4 overflow-x-auto pb-4' : 'flex-col gap-4'}`}>
          {items.map((item, index) => (
            <div
              key={index}
              className={`relative ${orientation === 'horizontal' ? 'min-w-[200px] flex-shrink-0' : ''}`}
            >
              <div className="flex items-start gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-4 h-4 rounded-full bg-indigo-500 mt-2" />
                  {index < items.length - 1 && orientation === 'vertical' && (
                    <div className="w-0.5 h-full bg-gray-600 mt-2" />
                  )}
                  {index < items.length - 1 && orientation === 'horizontal' && (
                    <div className="w-full h-0.5 bg-gray-600 mt-2 min-w-[40px]" />
                  )}
                </div>
                <div className="flex-1 group">
                  <input
                    type="text"
                    value={item.date}
                    onChange={(e) => handleItemChange(index, 'date', e.target.value)}
                    placeholder="Date"
                    className="text-indigo-400 font-semibold bg-transparent border-none outline-none w-full placeholder-gray-600 mb-1"
                  />
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => handleItemChange(index, 'title', e.target.value)}
                    placeholder="Event title"
                    className="text-white font-medium bg-transparent border-none outline-none w-full placeholder-gray-600 mb-1"
                  />
                  <textarea
                    value={item.description}
                    onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                    placeholder="Description"
                    rows={2}
                    className="text-gray-400 text-sm bg-transparent border-none outline-none w-full placeholder-gray-600 resize-none"
                  />
                  {items.length > 1 && (
                    <button
                      onClick={() => handleRemoveItem(index)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-500 hover:text-red-400 mt-1"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={handleAddItem}
          className="flex items-center gap-2 mt-4 text-gray-400 hover:text-white transition-colors"
        >
          <Plus size={16} />
          <span className="text-sm">Add event</span>
        </button>
      </div>
    </NodeViewWrapper>
  );
};
