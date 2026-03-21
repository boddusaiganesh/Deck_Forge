import React, { useState, useEffect, useCallback } from 'react';
import { NodeViewWrapper } from '@tiptap/react';
import { NodeViewProps } from '@tiptap/react';
import { Info, AlertTriangle, CheckCircle, AlertCircle, Lightbulb, Plus, Trash2 } from 'lucide-react';

interface Stat {
  value: string;
  label: string;
  icon?: string;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
}

export const StatBlockComponent: React.FC<NodeViewProps> = ({ node, updateAttributes, selected }) => {
  const [stats, setStats] = useState<Stat[]>(node.attrs.stats || [
    { value: '0', label: 'Stat', change: '', changeType: 'neutral' }
  ]);

  useEffect(() => {
    setStats(node.attrs.stats || [
      { value: '0', label: 'Stat', change: '', changeType: 'neutral' }
    ]);
  }, [node.attrs.stats]);

  const updateStats = useCallback((newStats: Stat[]) => {
    setStats(newStats);
    updateAttributes({ stats: newStats });
  }, [updateAttributes]);

  const handleStatChange = (index: number, field: keyof Stat, value: string) => {
    const newStats = [...stats];
    newStats[index] = { ...newStats[index], [field]: value };
    updateStats(newStats);
  };

  const handleAddStat = () => {
    const newStats = [...stats, { value: '0', label: 'Stat', change: '', changeType: 'neutral' }];
    updateStats(newStats);
  };

  const handleRemoveStat = (index: number) => {
    if (stats.length <= 1) return;
    const newStats = stats.filter((_, i) => i !== index);
    updateStats(newStats);
  };

  const changeColors = {
    positive: 'text-green-400',
    negative: 'text-red-400',
    neutral: 'text-gray-400',
  };

  return (
    <NodeViewWrapper className="block-wrapper">
      <div
        className={`rounded-lg p-4 transition-all ${
          selected ? 'ring-2 ring-indigo-500 bg-surface-light' : 'bg-transparent'
        }`}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-gray-800/50 rounded-lg p-4 border border-gray-700 group"
            >
              <div className="flex justify-between items-start mb-2">
                <input
                  type="text"
                  value={stat.value}
                  onChange={(e) => handleStatChange(index, 'value', e.target.value)}
                  placeholder="Value"
                  className="text-3xl font-bold text-white bg-transparent border-none outline-none w-full placeholder-gray-600"
                />
                {stats.length > 1 && (
                  <button
                    onClick={() => handleRemoveStat(index)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-500 hover:text-red-400"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
              <input
                type="text"
                value={stat.label}
                onChange={(e) => handleStatChange(index, 'label', e.target.value)}
                placeholder="Label"
                className="w-full text-gray-400 bg-transparent border-none outline-none placeholder-gray-600"
              />
              {stat.change && (
                <select
                  value={stat.changeType || 'neutral'}
                  onChange={(e) => handleStatChange(index, 'changeType', e.target.value)}
                  className={`mt-2 text-sm bg-transparent border-none outline-none cursor-pointer ${changeColors[stat.changeType || 'neutral']}`}
                >
                  <option value="positive">+{stat.change}</option>
                  <option value="negative">-{stat.change}</option>
                  <option value="neutral">{stat.change}</option>
                </select>
              )}
              {!stat.change && (
                <input
                  type="text"
                  value={stat.change || ''}
                  onChange={(e) => handleStatChange(index, 'change', e.target.value)}
                  placeholder="Change (e.g. +12%)"
                  className="mt-2 text-sm text-gray-500 bg-transparent border-none outline-none placeholder-gray-600"
                />
              )}
            </div>
          ))}
        </div>
        
        <button
          onClick={handleAddStat}
          className="flex items-center gap-2 mt-4 text-gray-400 hover:text-white transition-colors"
        >
          <Plus size={16} />
          <span className="text-sm">Add stat</span>
        </button>
      </div>
    </NodeViewWrapper>
  );
};
