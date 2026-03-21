import React, { useState, useEffect } from 'react';
import { NodeViewWrapper } from '@tiptap/react';
import { NodeViewProps } from '@tiptap/react';

export const TableBlockComponent: React.FC<NodeViewProps> = ({ node, updateAttributes, selected }) => {
  const [headers, setHeaders] = useState<string[]>(node.attrs.headers || ['Column 1', 'Column 2', 'Column 3']);
  const [rows, setRows] = useState<string[][]>(node.attrs.rows || [['', '', '']]);

  useEffect(() => {
    setHeaders(node.attrs.headers || ['Column 1', 'Column 2', 'Column 3']);
    setRows(node.attrs.rows || [['', '', '']]);
  }, [node.attrs.headers, node.attrs.rows]);

  const updateTable = () => {
    updateAttributes({ headers, rows });
  };

  const handleHeaderChange = (index: number, value: string) => {
    const newHeaders = [...headers];
    newHeaders[index] = value;
    setHeaders(newHeaders);
    updateTable();
  };

  const handleCellChange = (rowIndex: number, cellIndex: number, value: string) => {
    const newRows = [...rows];
    newRows[rowIndex][cellIndex] = value;
    setRows(newRows);
    updateTable();
  };

  const addColumn = () => {
    const newHeaders = [...headers, 'New Column'];
    const newRows = rows.map(row => [...row, '']);
    setHeaders(newHeaders);
    setRows(newRows);
    updateTable();
  };

  const addRow = () => {
    const newRows = [...rows, Array(headers.length).fill('')];
    setRows(newRows);
    updateTable();
  };

  return (
    <NodeViewWrapper className="block-wrapper">
      <div className={`rounded-lg overflow-hidden ${selected ? 'ring-2 ring-indigo-500' : ''}`}>
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-800">
              {headers.map((header, index) => (
                <th key={index} className="border border-gray-700 p-2">
                  <input
                    type="text"
                    value={header}
                    onChange={(e) => handleHeaderChange(index, e.target.value)}
                    className="w-full bg-transparent text-white font-semibold text-center outline-none"
                  />
                </th>
              ))}
              <th className="border border-gray-700 p-2">
                <button onClick={addColumn} className="text-gray-400 hover:text-white">+</button>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="bg-gray-900 hover:bg-gray-850">
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} className="border border-gray-700 p-2">
                    <input
                      type="text"
                      value={cell}
                      onChange={(e) => handleCellChange(rowIndex, cellIndex, e.target.value)}
                      className="w-full bg-transparent text-white text-center outline-none"
                    />
                  </td>
                ))}
                <td className="border border-gray-700 p-2"></td>
              </tr>
            ))}
          </tbody>
        </table>
        <button
          onClick={addRow}
          className="mt-2 px-4 py-2 bg-gray-800 text-gray-400 hover:text-white rounded"
        >
          + Add Row
        </button>
      </div>
    </NodeViewWrapper>
  );
};
