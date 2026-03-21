import React, { useState, useCallback, useEffect } from 'react';
import {
  CheckCircle2,
  Circle,
  ChevronRight,
  GripVertical,
  Sparkles,
  Trash2,
  Copy,
  Plus,
  Edit2,
  Loader2,
} from 'lucide-react';
import { cn } from '../../utils';
import type { OutlineItem, CardLayout } from '../../types';

interface OutlineEditorProps {
  outline: OutlineItem[];
  onUpdate: (outline: OutlineItem[]) => void;
  onGenerate?: () => void;
  isGenerating?: boolean;
}

export const OutlineEditor: React.FC<OutlineEditorProps> = ({
  outline,
  onUpdate,
  onGenerate,
  isGenerating = false,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const handleToggleItem = useCallback((id: string) => {
    const updated = outline.map(item =>
      item.id === id ? { ...item, enabled: !item.enabled } : item
    );
    onUpdate(updated);
  }, [outline, onUpdate]);

  const handleStartEdit = useCallback((item: OutlineItem) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditDescription(item.description);
  }, []);

  const handleSaveEdit = useCallback(() => {
    if (!editingId) return;
    
    const updated = outline.map(item =>
      item.id === editingId
        ? { ...item, title: editTitle, description: editDescription }
        : item
    );
    onUpdate(updated);
    setEditingId(null);
    setEditTitle('');
    setEditDescription('');
  }, [editingId, editTitle, editDescription, outline, onUpdate]);

  const handleCancelEdit = useCallback(() => {
    setEditingId(null);
    setEditTitle('');
    setEditDescription('');
  }, []);

  const handleDeleteItem = useCallback((id: string) => {
    const updated = outline.filter(item => item.id !== id);
    onUpdate(updated);
  }, [outline, onUpdate]);

  const handleAddItem = useCallback(() => {
    const newItem: OutlineItem = {
      id: Date.now().toString(),
      title: 'New Slide',
      description: 'Add description',
      suggested_layout: 'full' as CardLayout,
      suggested_blocks: ['text'],
      order: outline.length,
      enabled: true,
    };
    onUpdate([...outline, newItem]);
    setEditingId(newItem.id);
    setEditTitle(newItem.title);
    setEditDescription(newItem.description);
  }, [outline, onUpdate]);

  const handleReorder = useCallback((fromIndex: number, toIndex: number) => {
    const updated = [...outline];
    const [removed] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, removed);
    updated.forEach((item, index) => { item.order = index; });
    onUpdate(updated);
  }, [outline, onUpdate]);

  const handleDuplicateItem = useCallback((item: OutlineItem) => {
    const duplicate: OutlineItem = {
      ...item,
      id: Date.now().toString(),
      title: `${item.title} (copy)`,
      order: outline.length,
    };
    onUpdate([...outline, duplicate]);
  }, [outline, onUpdate]);

  const enabledCount = outline.filter(o => o.enabled).length;

  return (
    <div className="outline-editor">
      <div className="outline-header">
        <h3>
          <Sparkles size={18} />
          Presentation Outline
        </h3>
        <span className="outline-count">
          {enabledCount} of {outline.length} slides
        </span>
      </div>

      <div className="outline-actions">
        <button
          className="add-slide-btn"
          onClick={handleAddItem}
          type="button"
        >
          <Plus size={16} />
          Add Slide
        </button>
        {onGenerate && (
          <button
            className="generate-btn primary"
            onClick={onGenerate}
            disabled={isGenerating || enabledCount === 0}
            type="button"
          >
            {isGenerating ? (
              <>
                <Loader2 size={16} className="spinner" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles size={16} />
                Generate Slides
              </>
            )}
          </button>
        )}
      </div>

      <div className="outline-list">
        {outline.length === 0 ? (
          <div className="outline-empty">
            <Sparkles size={48} />
            <p>No slides yet</p>
            <span>Add slides manually or use AI to generate an outline</span>
            {onGenerate && (
              <button
                className="generate-btn primary"
                onClick={onGenerate}
                type="button"
              >
                <Sparkles size={16} />
                Generate with AI
              </button>
            )}
          </div>
        ) : (
          outline.map((item, index) => (
            <div
              key={item.id}
              className={cn(
                'outline-item',
                item.enabled ? 'enabled' : 'disabled',
                editingId === item.id && 'editing'
              )}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', index.toString());
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const fromIndex = parseInt(e.dataTransfer.getData('text/plain'));
                handleReorder(fromIndex, index);
              }}
            >
              <div className="item-drag-handle">
                <GripVertical size={14} />
              </div>

              <button
                className="item-toggle"
                onClick={() => handleToggleItem(item.id)}
                type="button"
              >
                {item.enabled ? (
                  <CheckCircle2 size={18} />
                ) : (
                  <Circle size={18} />
                )}
              </button>

              <div className="item-content">
                {editingId === item.id ? (
                  <div className="item-edit-form">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      placeholder="Slide title"
                      className="edit-title-input"
                      autoFocus
                    />
                    <textarea
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      placeholder="Description"
                      className="edit-description-input"
                      rows={2}
                    />
                    <div className="edit-actions">
                      <button
                        onClick={handleSaveEdit}
                        className="save-btn"
                        type="button"
                      >
                        Save
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className="cancel-btn"
                        type="button"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="item-header">
                      <span className="item-title">{item.title}</span>
                      <ChevronRight size={14} className="item-arrow" />
                    </div>
                    <p className="item-description">{item.description}</p>
                    <div className="item-meta">
                      <span className="item-layout">
                        {item.suggested_layout}
                      </span>
                      <span className="item-blocks">
                        {item.suggested_blocks.join(', ')}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {editingId !== item.id && (
                <div className="item-actions">
                  <button
                    onClick={() => handleStartEdit(item)}
                    title="Edit"
                    type="button"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={() => handleDuplicateItem(item)}
                    title="Duplicate"
                    type="button"
                  >
                    <Copy size={14} />
                  </button>
                  <button
                    onClick={() => handleDeleteItem(item.id)}
                    title="Delete"
                    type="button"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div className="outline-footer">
        <span>
          Drag items to reorder. Click the circle to enable/disable slides.
        </span>
      </div>
    </div>
  );
};

export default OutlineEditor;
