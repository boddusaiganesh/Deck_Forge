import React, { useState } from 'react';
import { Columns3, Plus, Trash2, GripVertical } from 'lucide-react';

interface ColumnsBlockComponentProps {
  columns?: Array<{
    id: string;
    width: string;
    blocks: Array<{ id: string; type: string; content: any }>;
  }>;
  columnCount?: number;
  onChange?: (content: { columns: any[]; columnCount: number }) => void;
  onBlockChange?: (columnIndex: number, blockIndex: number, content: any) => void;
  children?: React.ReactNode;
}

export default function ColumnsBlockComponent({
  columns = [],
  columnCount = 2,
  onChange,
  onBlockChange,
  children,
}: ColumnsBlockComponentProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draggedColumn, setDraggedColumn] = useState<number | null>(null);

  const handleAddColumn = () => {
    if (columnCount >= 4) return;
    onChange?.({
      columns: [
        ...columns,
        { id: `col-${Date.now()}`, width: `${100 / (columnCount + 1)}%`, blocks: [] },
      ],
      columnCount: columnCount + 1,
    });
  };

  const handleRemoveColumn = (index: number) => {
    if (columnCount <= 1) return;
    const newColumns = columns.filter((_, i) => i !== index);
    onChange?.({
      columns: newColumns,
      columnCount: columnCount - 1,
    });
  };

  const handleWidthChange = (index: number, width: string) => {
    const newColumns = [...columns];
    newColumns[index] = { ...newColumns[index], width };
    onChange?.({ columns: newColumns, columnCount });
  };

  const presetLayouts = [
    { label: '50/50', columns: ['50%', '50%'] },
    { label: '60/40', columns: ['60%', '40%'] },
    { label: '40/60', columns: ['40%', '60%'] },
    { label: '70/30', columns: ['70%', '30%'] },
    { label: '33/33/33', columns: ['33%', '33%', '34%'] },
    { label: '25/50/25', columns: ['25%', '50%', '25%'] },
  ];

  const applyPreset = (preset: typeof presetLayouts[0]) => {
    const newColumns = preset.columns.map((width, i) => ({
      id: columns[i]?.id || `col-${Date.now()}-${i}`,
      width,
      blocks: columns[i]?.blocks || [],
    }));
    onChange?.({ columns: newColumns, columnCount: preset.columns.length });
  };

  if (isEditing) {
    return (
      <div className="rounded-lg border border-white/10 bg-white/5 p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-white/40">
            <Columns3 size={14} />
            <span className="text-xs uppercase">Columns</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleAddColumn}
              disabled={columnCount >= 4}
              className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded text-white/60 text-xs disabled:opacity-30"
            >
              <Plus size={12} className="inline mr-1" />
              Add
            </button>
            <button
              onClick={() => setIsEditing(false)}
              className="px-2 py-1 bg-indigo-600 hover:bg-indigo-500 rounded text-white text-xs"
            >
              Done
            </button>
          </div>
        </div>

        <div className="mb-4">
          <label className="text-white/60 text-xs mb-2 block">Quick Layouts</label>
          <div className="flex flex-wrap gap-2">
            {presetLayouts.map((preset) => (
              <button
                key={preset.label}
                onClick={() => applyPreset(preset)}
                className="px-3 py-2 bg-white/5 hover:bg-white/10 rounded text-white/60 text-xs transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-white/60 text-xs mb-2 block">Column Widths</label>
          {columns.map((col, index) => (
            <div key={col.id} className="flex items-center gap-3 bg-white/5 rounded-lg p-3">
              <div className="cursor-grab text-white/30">
                <GripVertical size={14} />
              </div>
              <span className="text-white/60 text-xs w-6">#{index + 1}</span>
              <input
                type="text"
                value={col.width}
                onChange={(e) => handleWidthChange(index, e.target.value)}
                className="flex-1 bg-white/10 text-white px-2 py-1 rounded text-sm"
                placeholder="e.g., 50%"
              />
              <input
                type="range"
                min="10"
                max="90"
                value={parseInt(col.width) || 50}
                onChange={(e) => handleWidthChange(index, `${e.target.value}%`)}
                className="flex-1 accent-indigo-500"
              />
              <button
                onClick={() => handleRemoveColumn(index)}
                disabled={columnCount <= 1}
                className="p-1 hover:bg-red-500/20 rounded text-white/40 hover:text-red-400 disabled:opacity-30"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg overflow-hidden">
      <div className="flex gap-4" style={{ minHeight: '100px' }}>
        {Array.from({ length: columnCount }).map((_, index) => (
          <div
            key={index}
            className="flex-1 bg-white/5 rounded-lg p-4 min-w-0"
            onClick={() => setIsEditing(true)}
          >
            {columns[index]?.blocks?.length > 0 ? (
              <div className="space-y-2">
                {columns[index].blocks.map((block) => (
                  <div key={block.id} className="bg-white/5 rounded p-2 text-white/60 text-sm">
                    {block.type}
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-white/30 text-sm">
                Column {index + 1}
              </div>
            )}
          </div>
        ))}
      </div>
      {children}
    </div>
  );
}
