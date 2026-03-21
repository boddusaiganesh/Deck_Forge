import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  MoreHorizontal,
  Trash2,
  Copy,
  Download,
  Upload,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Eye,
  Edit3,
  Layout,
  Image,
  FileText,
  Sparkles,
} from 'lucide-react';
import { useDeckStore } from '../../stores/deckStore';
import type { Card } from '../../types';

interface CardCanvasProps {
  card: Card | null;
  isPreview?: boolean;
  onPreviewMode?: (preview: boolean) => void;
}

export const CardCanvas: React.FC<CardCanvasProps> = ({
  card,
  isPreview = false,
  onPreviewMode,
}) => {
  const {
    addBlock,
    updateCard,
    deleteCard,
    duplicateCard,
    setActiveBlock,
    activeBlockId,
  } = useDeckStore();

  const [showMenu, setShowMenu] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleAddBlock = useCallback((type: string) => {
    if (!card) return;
    addBlock(card.id, { type: type as any });
  }, [card, addBlock]);

  const handleCardBackground = useCallback(() => {
    if (!card) return;
  }, [card]);

  const renderCardContent = () => {
    if (!card) {
      return (
        <div className="card-empty">
          <FileText size={48} />
          <h3>No Card Selected</h3>
          <p>Select a card from the sidebar or create a new one</p>
        </div>
      );
    }

    if (card.blocks.length === 0) {
      return (
        <div className="card-empty">
          <Sparkles size={48} />
          <h3>Empty Card</h3>
          <p>Add blocks using the toolbar or press "/" to open the slash menu</p>
          <button
            className="add-block-btn"
            onClick={() => handleAddBlock('text')}
            type="button"
          >
            <Plus size={16} />
            Add Text Block
          </button>
        </div>
      );
    }

    return (
      <div className="card-blocks">
        {card.blocks.map((block) => (
          <div
            key={block.id}
            className={`card-block ${activeBlockId === block.id ? 'active' : ''}`}
            onClick={() => setActiveBlock(block.id)}
          >
            <div className="block-content">
              {block.type === 'heading' && (
                <input
                  type="text"
                  value={block.content}
                  placeholder="Heading..."
                  className="heading-input"
                  onChange={(e) => updateCard(card.id, {
                    blocks: card.blocks.map(b =>
                      b.id === block.id ? { ...b, content: e.target.value } : b
                    )
                  })}
                />
              )}
              {block.type === 'text' && (
                <textarea
                  value={block.content}
                  placeholder="Start typing..."
                  className="text-input"
                  onChange={(e) => updateCard(card.id, {
                    blocks: card.blocks.map(b =>
                      b.id === block.id ? { ...b, content: e.target.value } : b
                    )
                  })}
                />
              )}
              {block.type === 'image' && block.properties?.url && (
                <div className="image-container">
                  <img src={block.properties.url} alt="" />
                  {block.properties.caption && (
                    <p className="image-caption">{block.properties.caption}</p>
                  )}
                </div>
              )}
              {block.type === 'chart' && (
                <div className="chart-container">
                  <div className="chart-placeholder">
                    Chart: {block.properties?.chartType || 'bar'}
                  </div>
                </div>
              )}
              {block.type === 'stat' && (
                <div className="stat-container">
                  <span className="stat-value">{block.content}</span>
                  <span className="stat-label">{block.properties?.label}</span>
                </div>
              )}
              {block.type === 'quote' && (
                <blockquote className="quote-container">
                  <p>{block.content}</p>
                  {block.properties?.attribution && (
                    <cite>{block.properties.attribution}</cite>
                  )}
                </blockquote>
              )}
              {block.type === 'code' && (
                <pre className="code-container">
                  <code>{block.content}</code>
                </pre>
              )}
              {block.type === 'divider' && <hr />}
              {!['heading', 'text', 'image', 'chart', 'stat', 'quote', 'code', 'divider'].includes(block.type) && (
                <div className="generic-block">
                  {block.content || <em>Empty block</em>}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const getBackgroundStyle = () => {
    if (!card?.background) return {};

    const { type, value, overlay } = card.background;

    if (type === 'solid') {
      return { backgroundColor: value };
    }
    if (type === 'gradient') {
      return { background: value };
    }
    if (type === 'image') {
      return {
        backgroundImage: `url(${value})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      };
    }
    return {};
  };

  return (
    <div className="card-canvas">
      {card && (
        <div className="card-toolbar">
          <div className="toolbar-left">
            <button
              className="toolbar-btn"
              onClick={() => handleAddBlock('text')}
              title="Add text block"
              type="button"
            >
              <FileText size={16} />
            </button>
            <button
              className="toolbar-btn"
              onClick={() => handleAddBlock('image')}
              title="Add image block"
              type="button"
            >
              <Image size={16} />
            </button>
            <button
              className="toolbar-btn"
              onClick={() => handleAddBlock('chart')}
              title="Add chart block"
              type="button"
            >
              <Layout size={16} />
            </button>
            <button
              className="toolbar-btn"
              onClick={() => handleAddBlock('ai')}
              title="AI assist"
              type="button"
            >
              <Sparkles size={16} />
            </button>
          </div>

          <div className="toolbar-right">
            <button
              className={`toolbar-btn ${isPreview ? 'active' : ''}`}
              onClick={() => onPreviewMode?.(!isPreview)}
              title={isPreview ? 'Edit mode' : 'Preview mode'}
              type="button"
            >
              {isPreview ? <Edit3 size={16} /> : <Eye size={16} />}
            </button>
            <button
              className="toolbar-btn"
              onClick={() => setShowMenu(!showMenu)}
              title="More options"
              type="button"
            >
              <MoreHorizontal size={16} />
            </button>
          </div>

          {showMenu && (
            <div className="card-menu">
              <button
                onClick={() => { duplicateCard(card.id); setShowMenu(false); }}
                type="button"
              >
                <Copy size={14} />
                Duplicate Card
              </button>
              <button
                onClick={() => { handleCardBackground(); setShowMenu(false); }}
                type="button"
              >
                <Upload size={14} />
                Set Background
              </button>
              <button
                onClick={() => { /* export */ setShowMenu(false); }}
                type="button"
              >
                <Download size={14} />
                Export Card
              </button>
              <hr />
              <button
                className="danger"
                onClick={() => { deleteCard(card.id); setShowMenu(false); }}
                type="button"
              >
                <Trash2 size={14} />
                Delete Card
              </button>
            </div>
          )}
        </div>
      )}

      <div
        className={`card-canvas-content ${isPreview ? 'preview-mode' : ''}`}
        style={getBackgroundStyle()}
      >
        {renderCardContent()}
      </div>
    </div>
  );
};

export default CardCanvas;
