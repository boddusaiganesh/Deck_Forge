import React, { useState, useEffect } from 'react';
import { NodeViewWrapper } from '@tiptap/react';
import { NodeViewProps } from '@tiptap/react';
import { Grid3X3, Plus, Trash2, MoveVertical } from 'lucide-react';

interface IconItem {
  id: string;
  icon: string;
  label: string;
  description?: string;
}

const DEFAULT_ICONS = [
  'star', 'heart', 'zap', 'shield', 'globe', 'lock', 'rocket', 'target',
  'trending-up', 'users', 'award', 'briefcase', 'calendar', 'clock', 'code',
  'database', 'cloud', 'server', 'settings', 'layers', 'box', 'package',
  'gift', 'gem', 'crown', 'flag', 'compass', 'map', 'navigation', 'anchor',
  'cpu', 'monitor', 'smartphone', 'tablet', 'wifi', 'bluetooth', 'battery',
  'sun', 'moon', 'cloud', 'droplet', 'flame', 'leaf', 'sunset', 'sunrise'
];

export const IconGridBlockComponent: React.FC<NodeViewProps> = ({ node, updateAttributes, selected }) => {
  const [items, setItems] = useState<IconItem[]>(node.attrs.items || []);
  const [columns, setColumns] = useState(node.attrs.columns || 4);
  const [isEditing, setIsEditing] = useState(items.length === 0);

  useEffect(() => {
    setItems(node.attrs.items || []);
    setColumns(node.attrs.columns || 4);
    setIsEditing(items.length === 0);
  }, [node.attrs.items, node.attrs.columns]);

  const addItem = () => {
    const newItem: IconItem = {
      id: `item-${Date.now()}`,
      icon: DEFAULT_ICONS[Math.floor(Math.random() * DEFAULT_ICONS.length)],
      label: 'New Item',
      description: '',
    };
    const newItems = [...items, newItem];
    setItems(newItems);
    updateAttributes({ items: newItems });
  };

  const updateItem = (id: string, updates: Partial<IconItem>) => {
    const newItems = items.map(item =>
      item.id === id ? { ...item, ...updates } : item
    );
    setItems(newItems);
    updateAttributes({ items: newItems });
  };

  const removeItem = (id: string) => {
    const newItems = items.filter(item => item.id !== id);
    setItems(newItems);
    updateAttributes({ items: newItems });
  };

  const handleRemoveBlock = () => {
    setItems([]);
    updateAttributes({ items: [] });
    setIsEditing(true);
  };

  if (isEditing || items.length === 0) {
    return (
      <NodeViewWrapper className="block-wrapper">
        <div
          className={`rounded-lg border-2 border-dashed p-8 transition-all text-center ${
            selected
              ? 'border-indigo-500 bg-indigo-500/10'
              : 'border-gray-600 hover:border-gray-500'
          }`}
        >
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gray-700 flex items-center justify-center">
              <Grid3X3 className="text-gray-400" size={32} />
            </div>

            <div className="space-y-4 w-full max-w-lg">
              <p className="text-gray-400">
                Add an icon grid to showcase features, benefits, or any list of items with icons.
              </p>

              <button
                onClick={addItem}
                className="w-full px-4 py-3 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors flex items-center justify-center gap-2"
              >
                <Plus size={20} />
                Add First Icon
              </button>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm text-gray-400 mb-2 text-left">Columns</label>
                  <select
                    value={columns}
                    onChange={(e) => {
                      setColumns(Number(e.target.value));
                      updateAttributes({ columns: Number(e.target.value) });
                    }}
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value={2}>2 Columns</option>
                    <option value={3}>3 Columns</option>
                    <option value={4}>4 Columns</option>
                    <option value={6}>6 Columns</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </NodeViewWrapper>
    );
  }

  return (
    <NodeViewWrapper className="block-wrapper">
      <div
        className={`rounded-lg transition-all ${
          selected ? 'ring-2 ring-indigo-500 p-2 -m-2' : ''
        }`}
      >
        <div
          className="grid gap-6"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col items-center text-center p-4 rounded-lg bg-gray-800/50 hover:bg-gray-800 transition-colors group relative"
            >
              {selected && (
                <button
                  onClick={() => removeItem(item.id)}
                  className="absolute top-1 right-1 p-1 bg-red-500 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={14} className="text-white" />
                </button>
              )}

              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center mb-3">
                <span className="text-2xl capitalize">{item.icon.charAt(0)}</span>
              </div>

              <h4 className="font-medium text-white mb-1">{item.label}</h4>
              
              {item.description && (
                <p className="text-sm text-gray-400">{item.description}</p>
              )}

              {selected && (
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => updateItem(item.id, { label: e.target.value })}
                  className="mt-2 w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-sm text-center focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Label"
                />
              )}
            </div>
          ))}

          {selected && (
            <button
              onClick={addItem}
              className="flex flex-col items-center justify-center p-4 rounded-lg border-2 border-dashed border-gray-600 hover:border-gray-500 text-gray-400 hover:text-gray-300 transition-colors min-h-[120px]"
            >
              <Plus size={24} />
              <span className="text-sm mt-2">Add Icon</span>
            </button>
          )}
        </div>

        {selected && (
          <div className="mt-4 flex justify-center">
            <button
              onClick={handleRemoveBlock}
              className="px-3 py-1 text-sm text-gray-400 hover:text-white transition-colors"
            >
              Clear All
            </button>
          </div>
        )}
      </div>
    </NodeViewWrapper>
  );
};
