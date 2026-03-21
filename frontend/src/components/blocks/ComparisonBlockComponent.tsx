import React, { useState, useEffect } from 'react';
import { NodeViewWrapper } from '@tiptap/react';
import { NodeViewProps } from '@tiptap/react';
import { Plus, Trash2, Check } from 'lucide-react';

export const ComparisonBlockComponent: React.FC<NodeViewProps> = ({ node, updateAttributes, selected }) => {
  const [columns, setColumns] = useState(node.attrs.columns || [
    { title: 'Option A', items: [''], highlighted: false },
    { title: 'Option B', items: [''], highlighted: false }
  ]);

  useEffect(() => {
    setColumns(node.attrs.columns || [
      { title: 'Option A', items: [''], highlighted: false },
      { title: 'Option B', items: [''], highlighted: false }
    ]);
  }, [node.attrs.columns]);

  const updateColumns = (newColumns: typeof columns) => {
    setColumns(newColumns);
    updateAttributes({ columns: newColumns });
  };

  const addColumn = () => {
    updateColumns([...columns, { title: 'New Option', items: [''], highlighted: false }]);
  };

  const removeColumn = (index: number) => {
    if (columns.length <= 2) return;
    updateColumns(columns.filter((_, i) => i !== index));
  };

  const updateTitle = (index: number, title: string) => {
    const newColumns = [...columns];
    newColumns[index].title = title;
    updateColumns(newColumns);
  };

  const updateItem = (colIndex: number, itemIndex: number, value: string) => {
    const newColumns = [...columns];
    newColumns[colIndex].items[itemIndex] = value;
    updateColumns(newColumns);
  };

  const addItem = (colIndex: number) => {
    const newColumns = [...columns];
    newColumns[colIndex].items.push('');
    updateColumns(newColumns);
  };

  const toggleHighlight = (index: number) => {
    const newColumns = [...columns];
    newColumns[index].highlighted = !newColumns[index].highlighted;
    updateColumns(newColumns);
  };

  return (
    <NodeViewWrapper className="block-wrapper">
      <div className={`rounded-lg p-4 ${selected ? 'ring-2 ring-indigo-500 bg-surface-light' : 'bg-transparent'}`}>
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns.length}, 1fr)` }}>
          {columns.map((column, colIndex) => (
            <div
              key={colIndex}
              className={`rounded-lg p-4 ${column.highlighted ? 'bg-indigo-500/20 border-2 border-indigo-500' : 'bg-gray-800/50 border-2 border-transparent'}`}
            >
              <div className="flex items-center justify-between mb-3">
                <input
                  type="text"
                  value={column.title}
                  onChange={(e) => updateTitle(colIndex, e.target.value)}
                  placeholder="Title"
                  className="text-lg font-semibold bg-transparent border-none outline-none text-white w-full"
                />
                <button
                  onClick={() => toggleHighlight(colIndex)}
                  className={`p-1 rounded ${column.highlighted ? 'text-indigo-400' : 'text-gray-500 hover:text-white'}`}
                >
                  <Check size={20} />
                </button>
              </div>
              
              <div className="space-y-2">
                {column.items.map((item, itemIndex) => (
                  <div key={itemIndex} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-gray-600 flex-shrink-0" />
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => updateItem(colIndex, itemIndex, e.target.value)}
                      placeholder="Feature..."
                      className="flex-1 bg-transparent border-none outline-none text-gray-300 text-sm"
                    />
                  </div>
                ))}
              </div>
              
              <button
                onClick={() => addItem(colIndex)}
                className="mt-2 text-sm text-gray-400 hover:text-white flex items-center gap-1"
              >
                <Plus size={14} /> Add item
              </button>
              
              {columns.length > 2 && (
                <button
                  onClick={() => removeColumn(colIndex)}
                  className="mt-2 text-sm text-red-400 hover:text-red-300"
                >
                  Remove column
                </button>
              )}
            </div>
          ))}
        </div>
        
        <button
          onClick={addColumn}
          className="mt-4 flex items-center gap-2 text-gray-400 hover:text-white"
        >
          <Plus size={16} /> Add Column
        </button>
      </div>
    </NodeViewWrapper>
  );
};
