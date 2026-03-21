import React, { useState, useEffect, useCallback } from 'react';
import { NodeViewWrapper } from '@tiptap/react';
import { NodeViewProps } from '@tiptap/react';
import { BarChart3, LineChart, PieChart, Plus, Trash2 } from 'lucide-react';

interface Dataset {
  label: string;
  values: number[];
  color?: string;
}

export const ChartBlockComponent: React.FC<NodeViewProps> = ({ node, updateAttributes, selected }) => {
  const [chartType, setChartType] = useState<'bar' | 'line' | 'pie'>(node.attrs.chartType || 'bar');
  const [labels, setLabels] = useState<string[]>(node.attrs.data?.labels || ['Q1', 'Q2', 'Q3', 'Q4']);
  const [datasets, setDatasets] = useState<Dataset[]>(node.attrs.data?.datasets || [
    { label: 'Series 1', values: [30, 45, 60, 75], color: '#6366f1' }
  ]);

  useEffect(() => {
    setChartType(node.attrs.chartType || 'bar');
    setLabels(node.attrs.data?.labels || ['Q1', 'Q2', 'Q3', 'Q4']);
    setDatasets(node.attrs.data?.datasets || [
      { label: 'Series 1', values: [30, 45, 60, 75], color: '#6366f1' }
    ]);
  }, [node.attrs.chartType, node.attrs.data]);

  const updateChart = useCallback((newLabels: string[], newDatasets: Dataset[]) => {
    updateAttributes({
      chartType,
      data: { labels: newLabels, datasets: newDatasets }
    });
  }, [chartType, updateAttributes]);

  const handleLabelChange = (index: number, value: string) => {
    const newLabels = [...labels];
    newLabels[index] = value;
    setLabels(newLabels);
    updateChart(newLabels, datasets);
  };

  const handleDatasetLabelChange = (index: number, value: string) => {
    const newDatasets = [...datasets];
    newDatasets[index].label = value;
    setDatasets(newDatasets);
    updateChart(labels, newDatasets);
  };

  const handleDatasetValueChange = (datasetIndex: number, valueIndex: number, value: string) => {
    const newDatasets = [...datasets];
    newDatasets[datasetIndex].values[valueIndex] = parseFloat(value) || 0;
    setDatasets(newDatasets);
    updateChart(labels, newDatasets);
  };

  const chartTypes = [
    { value: 'bar', icon: BarChart3, label: 'Bar' },
    { value: 'line', icon: LineChart, label: 'Line' },
    { value: 'pie', icon: PieChart, label: 'Pie' },
  ] as const;

  return (
    <NodeViewWrapper className="block-wrapper">
      <div
        className={`rounded-lg p-4 transition-all ${
          selected ? 'ring-2 ring-indigo-500 bg-surface-light' : 'bg-transparent'
        }`}
      >
        <div className="flex items-center gap-2 mb-4">
          {chartTypes.map(({ value, icon: Icon, label }) => (
            <button
              key={value}
              onClick={() => {
                setChartType(value);
                updateAttributes({ chartType: value });
              }}
              className={`flex items-center gap-2 px-3 py-1 rounded text-sm transition-colors ${
                chartType === value
                  ? 'bg-indigo-500 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm text-gray-400 mb-2 block">Labels</label>
            <div className="flex gap-2 flex-wrap">
              {labels.map((label, index) => (
                <input
                  key={index}
                  type="text"
                  value={label}
                  onChange={(e) => handleLabelChange(index, e.target.value)}
                  className="px-3 py-1 bg-gray-800 border border-gray-700 rounded text-white text-sm w-20"
                />
              ))}
            </div>
          </div>

          {datasets.map((dataset, datasetIndex) => (
            <div key={datasetIndex} className="bg-gray-800/50 rounded-lg p-3">
              <div className="flex gap-2 mb-2">
                <input
                  type="color"
                  value={dataset.color || '#6366f1'}
                  onChange={(e) => {
                    const newDatasets = [...datasets];
                    newDatasets[datasetIndex].color = e.target.value;
                    setDatasets(newDatasets);
                    updateChart(labels, newDatasets);
                  }}
                  className="w-8 h-8 rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={dataset.label}
                  onChange={(e) => handleDatasetLabelChange(datasetIndex, e.target.value)}
                  placeholder="Series name"
                  className="flex-1 px-3 py-1 bg-gray-800 border border-gray-700 rounded text-white text-sm"
                />
                {datasets.length > 1 && (
                  <button
                    onClick={() => {
                      const newDatasets = datasets.filter((_, i) => i !== datasetIndex);
                      setDatasets(newDatasets);
                      updateChart(labels, newDatasets);
                    }}
                    className="px-2 py-1 text-gray-400 hover:text-red-400"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
              <div className="flex gap-2 flex-wrap">
                {dataset.values.map((value, valueIndex) => (
                  <input
                    key={valueIndex}
                    type="number"
                    value={value}
                    onChange={(e) => handleDatasetValueChange(datasetIndex, valueIndex, e.target.value)}
                    className="w-16 px-2 py-1 bg-gray-800 border border-gray-700 rounded text-white text-sm text-center"
                  />
                ))}
              </div>
            </div>
          ))}

          <button
            onClick={() => {
              const newDatasets = [...datasets, { label: `Series ${datasets.length + 1}`, values: labels.map(() => 50), color: '#' + Math.floor(Math.random()*16777215).toString(16) }];
              setDatasets(newDatasets);
              updateChart(labels, newDatasets);
            }}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            <Plus size={16} />
            <span className="text-sm">Add series</span>
          </button>
        </div>

        <div className="mt-4 bg-gray-900 rounded-lg p-4 h-48 flex items-center justify-center">
          <div className="text-gray-500 text-sm">
            Chart preview: {chartType.charAt(0).toUpperCase() + chartType.slice(1)} Chart
          </div>
        </div>
      </div>
    </NodeViewWrapper>
  );
};
