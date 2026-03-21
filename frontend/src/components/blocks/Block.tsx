import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { 
  GripVertical, 
  Trash2, 
  Copy, 
  Plus, 
  ChevronDown,
  ChevronRight,
  Type,
  Image,
  List,
  BarChart3,
  Table,
  Hash,
  Clock,
  GitCompare,
  Quote,
  AlertCircle,
  Play,
  Code,
  Calculator,
  MousePointer,
  Layout,
  Sparkles,
  MoreHorizontal,
  Minus
} from 'lucide-react';
import { Block } from '../../types';
import { useDeckStore } from '../../stores/deckStore';

interface BlockProps {
  block: Block;
  isEditing?: boolean;
  onStartEdit?: () => void;
  onEndEdit?: () => void;
  onDelete?: () => void;
  onDuplicate?: () => void;
  onAddBelow?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  cardId: string;
}

const blockIcons: Record<string, React.ReactNode> = {
  heading: <Type size={14} />,
  text: <Type size={14} />,
  image: <Image size={14} />,
  'bulleted-list': <List size={14} />,
  'numbered-list': <List size={14} />,
  chart: <BarChart3 size={14} />,
  table: <Table size={14} />,
  stat: <Hash size={14} />,
  timeline: <Clock size={14} />,
  comparison: <GitCompare size={14} />,
  quote: <Quote size={14} />,
  callout: <AlertCircle size={14} />,
  button: <MousePointer size={14} />,
  code: <Code size={14} />,
  equation: <Calculator size={14} />,
  embed: <Play size={14} />,
  'divider': <Minus size={14} />,
  layout: <Layout size={14} />,
  ai: <Sparkles size={14} />,
};

export const Block: React.FC<BlockProps> = ({
  block,
  isEditing = false,
  onStartEdit,
  onEndEdit,
  onDelete,
  onDuplicate,
  onAddBelow,
  onMoveUp,
  onMoveDown,
  cardId,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  
  const { updateBlock } = useDeckStore();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id, data: { type: 'block', block, cardId } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleContentChange = useCallback((newContent: string) => {
    updateBlock(cardId, block.id, { content: newContent });
  }, [cardId, block.id, updateBlock]);

  const handleUpdateProperty = useCallback((key: string, value: any) => {
    updateBlock(cardId, block.id, { 
      properties: { ...block.properties, [key]: value } 
    });
  }, [cardId, block.id, block.properties, updateBlock]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && block.type !== 'code' && block.type !== 'equation') {
      e.preventDefault();
      onAddBelow?.();
    }
    if (e.key === 'Backspace' && !isEditing && block.content === '') {
      e.preventDefault();
      onDelete?.();
    }
    if (e.key === 'Escape') {
      onEndEdit?.();
    }
  }, [isEditing, block.content, block.type, onAddBelow, onDelete, onEndEdit]);

  const renderBlockContent = () => {
    if (!block) return null;

    const { properties } = block;

    switch (block.type) {
      case 'heading':
        return (
          <input
            type="text"
            value={block.content || ''}
            onChange={(e) => handleContentChange(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyDown={handleKeyDown}
            className="block-heading-input"
            data-level={properties?.level || 1}
            placeholder="Heading..."
            style={{
              fontSize: properties?.level === 1 ? '2em' : 
                        properties?.level === 2 ? '1.5em' : '1.25em',
              fontWeight: properties?.level === 1 ? 700 : 
                          properties?.level === 2 ? 600 : 500,
            }}
          />
        );

      case 'text':
        return (
          <textarea
            ref={contentRef}
            value={block.content || ''}
            onChange={(e) => handleContentChange(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyDown={handleKeyDown}
            className="block-textarea"
            placeholder="Start typing..."
            rows={3}
          />
        );

      case 'bulleted-list':
      case 'numbered-list':
        return (
          <div className="block-list-container">
            {block.content?.split('\n').map((item, index) => (
              <div key={index} className="block-list-item">
                <span className="block-list-marker">
                  {block.type === 'numbered-list' ? `${index + 1}.` : '•'}
                </span>
                <input
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const newItems = [...(block.content?.split('\n') || [])];
                    newItems[index] = e.target.value;
                    handleContentChange(newItems.join('\n'));
                  }}
                  className="block-list-input"
                  placeholder="List item..."
                />
              </div>
            ))}
            <button
              className="block-list-add"
              onClick={() => handleContentChange((block.content || '') + '\n')}
            >
              <Plus size={14} /> Add item
            </button>
          </div>
        );

      case 'image':
        return (
          <div className="block-image-container">
            {properties?.url ? (
              <img
                src={properties.url}
                alt={properties?.alt || 'Image'}
                className="block-image"
                style={{
                  width: properties?.width || '100%',
                  height: properties?.height || 'auto',
                  objectFit: properties?.fit || 'cover',
                }}
              />
            ) : (
              <div className="block-image-placeholder">
                <Image size={32} />
                <span>Click to add image URL</span>
                <input
                  type="text"
                  value={properties?.url || ''}
                  onChange={(e) => handleUpdateProperty('url', e.target.value)}
                  placeholder="Paste image URL..."
                  className="block-image-url-input"
                />
              </div>
            )}
            {properties?.caption && (
              <input
                type="text"
                value={properties.caption}
                onChange={(e) => handleUpdateProperty('caption', e.target.value)}
                className="block-image-caption"
                placeholder="Add caption..."
              />
            )}
          </div>
        );

      case 'chart':
        return (
          <div className="block-chart-container">
            {properties?.data ? (
              <div className="block-chart" data-chart-type={properties?.chartType || 'bar'}>
                <pre className="block-chart-data">
                  {JSON.stringify(properties.data, null, 2)}
                </pre>
                <span className="block-chart-label">Chart Data</span>
              </div>
            ) : (
              <div className="block-chart-placeholder">
                <BarChart3 size={32} />
                <span>Click to configure chart</span>
                <div className="block-chart-config">
                  <select
                    value={properties?.chartType || 'bar'}
                    onChange={(e) => handleUpdateProperty('chartType', e.target.value)}
                    className="block-chart-type-select"
                  >
                    <option value="bar">Bar Chart</option>
                    <option value="line">Line Chart</option>
                    <option value="pie">Pie Chart</option>
                    <option value="doughnut">Doughnut Chart</option>
                    <option value="radar">Radar Chart</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        );

      case 'table':
        return (
          <div className="block-table-container">
            {properties?.rows ? (
              <table className="block-table">
                <thead>
                  <tr>
                    {(properties.rows[0] || []).map((cell: string, i: number) => (
                      <th key={i}>
                        <input
                          type="text"
                          value={cell}
                          onChange={(e) => {
                            const newRows = [...properties.rows];
                            newRows[0][i] = e.target.value;
                            handleUpdateProperty('rows', newRows);
                          }}
                          className="block-table-input"
                        />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {properties.rows.slice(1).map((row: string[], ri: number) => (
                    <tr key={ri}>
                      {row.map((cell: string, ci: number) => (
                        <td key={ci}>
                          <input
                            type="text"
                            value={cell}
                            onChange={(e) => {
                              const newRows = [...properties.rows];
                              newRows[ri + 1][ci] = e.target.value;
                              handleUpdateProperty('rows', newRows);
                            }}
                            className="block-table-input"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="block-table-placeholder">
                <Table size={32} />
                <span>Click to add table data</span>
                <button
                  onClick={() => handleUpdateProperty('rows', [['Header 1', 'Header 2', 'Header 3'], ['Cell 1', 'Cell 2', 'Cell 3']])}
                  className="block-table-add-btn"
                >
                  Add Table
                </button>
              </div>
            )}
          </div>
        );

      case 'stat':
        return (
          <div className="block-stat-container">
            <input
              type="text"
              value={block.content || ''}
              onChange={(e) => handleContentChange(e.target.value)}
              className="block-stat-value"
              placeholder="0"
            />
            <input
              type="text"
              value={properties?.label || ''}
              onChange={(e) => handleUpdateProperty('label', e.target.value)}
              className="block-stat-label"
              placeholder="Label"
            />
            {properties?.trend && (
              <span className={`block-stat-trend ${properties.trend > 0 ? 'positive' : 'negative'}`}>
                {properties.trend > 0 ? '+' : ''}{properties.trend}%
              </span>
            )}
          </div>
        );

      case 'quote':
        return (
          <blockquote className="block-quote">
            <textarea
              value={block.content || ''}
              onChange={(e) => handleContentChange(e.target.value)}
              className="block-quote-text"
              placeholder="Enter quote..."
              rows={3}
            />
            <input
              type="text"
              value={properties?.attribution || ''}
              onChange={(e) => handleUpdateProperty('attribution', e.target.value)}
              className="block-quote-attribution"
              placeholder="— Attribution"
            />
          </blockquote>
        );

      case 'callout':
        return (
          <div 
            className={`block-callout block-callout-${properties?.style || 'info'}`}
            style={{
              backgroundColor: properties?.backgroundColor,
              borderColor: properties?.borderColor,
            }}
          >
            <span className="block-callout-icon">{properties?.icon || '💡'}</span>
            <textarea
              value={block.content || ''}
              onChange={(e) => handleContentChange(e.target.value)}
              className="block-callout-text"
              placeholder="Callout text..."
              rows={2}
            />
          </div>
        );

      case 'code':
        return (
          <div className="block-code-container">
            <select
              value={properties?.language || 'javascript'}
              onChange={(e) => handleUpdateProperty('language', e.target.value)}
              className="block-code-language"
            >
              <option value="javascript">JavaScript</option>
              <option value="typescript">TypeScript</option>
              <option value="python">Python</option>
              <option value="html">HTML</option>
              <option value="css">CSS</option>
              <option value="json">JSON</option>
              <option value="sql">SQL</option>
              <option value="bash">Bash</option>
              <option value="markdown">Markdown</option>
            </select>
            <textarea
              value={block.content || ''}
              onChange={(e) => handleContentChange(e.target.value)}
              className="block-code-textarea"
              placeholder="// Enter code..."
              rows={5}
              spellCheck={false}
            />
          </div>
        );

      case 'equation':
        return (
          <div className="block-equation-container">
            <input
              type="text"
              value={block.content || ''}
              onChange={(e) => handleContentChange(e.target.value)}
              className="block-equation-input"
              placeholder="e.g., E = mc^2"
            />
            {block.content && (
              <div className="block-equation-preview">
                <span className="block-equation-label">Preview:</span>
                <span className="block-equation-render">{block.content}</span>
              </div>
            )}
          </div>
        );

      case 'button':
        return (
          <div className="block-button-container">
            <input
              type="text"
              value={block.content || ''}
              onChange={(e) => handleContentChange(e.target.value)}
              className="block-button-text"
              placeholder="Button Text"
            />
            <input
              type="text"
              value={properties?.url || ''}
              onChange={(e) => handleUpdateProperty('url', e.target.value)}
              className="block-button-url"
              placeholder="Link URL"
            />
          </div>
        );

      case 'embed':
        return (
          <div className="block-embed-container">
            <input
              type="text"
              value={properties?.url || ''}
              onChange={(e) => handleUpdateProperty('url', e.target.value)}
              className="block-embed-url"
              placeholder="YouTube, Vimeo, or other embed URL..."
            />
            {properties?.url && (
              <div className="block-embed-preview">
                <Play size={24} />
                <span>Embedded: {properties.url}</span>
              </div>
            )}
          </div>
        );

      case 'divider':
        return (
          <hr className="block-divider" />
        );

      case 'timeline':
        return (
          <div className="block-timeline-container">
            {block.content?.split('\n').map((item, index) => (
              <div key={index} className="block-timeline-item">
                <div className="block-timeline-marker" />
                <div className="block-timeline-content">
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => {
                      const newItems = [...(block.content?.split('\n') || [])];
                      newItems[index] = e.target.value;
                      handleContentChange(newItems.join('\n'));
                    }}
                    className="block-timeline-input"
                    placeholder="Timeline event..."
                  />
                </div>
              </div>
            ))}
            <button
              className="block-timeline-add"
              onClick={() => handleContentChange((block.content || '') + '\n')}
            >
              <Plus size={14} /> Add event
            </button>
          </div>
        );

      case 'comparison':
        return (
          <div className="block-comparison-container">
            <div className="block-comparison-side left">
              <h4>
                <input
                  type="text"
                  value={properties?.leftTitle || ''}
                  onChange={(e) => handleUpdateProperty('leftTitle', e.target.value)}
                  className="block-comparison-title"
                  placeholder="Left Side Title"
                />
              </h4>
              <textarea
                value={properties?.leftContent || ''}
                onChange={(e) => handleUpdateProperty('leftContent', e.target.value)}
                className="block-comparison-content"
                placeholder="Left side content..."
                rows={4}
              />
            </div>
            <div className="block-comparison-divider">VS</div>
            <div className="block-comparison-side right">
              <h4>
                <input
                  type="text"
                  value={properties?.rightTitle || ''}
                  onChange={(e) => handleUpdateProperty('rightTitle', e.target.value)}
                  className="block-comparison-title"
                  placeholder="Right Side Title"
                />
              </h4>
              <textarea
                value={properties?.rightContent || ''}
                onChange={(e) => handleUpdateProperty('rightContent', e.target.value)}
                className="block-comparison-content"
                placeholder="Right side content..."
                rows={4}
              />
            </div>
          </div>
        );

      case 'ai':
        return (
          <div className="block-ai-container">
            <div className="block-ai-header">
              <Sparkles size={16} />
              <span>AI Generated</span>
            </div>
            <textarea
              value={block.content || ''}
              onChange={(e) => handleContentChange(e.target.value)}
              className="block-ai-content"
              placeholder="AI content..."
              rows={4}
            />
          </div>
        );

      default:
        return (
          <div 
            ref={contentRef}
            contentEditable={isEditing}
            onBlur={(e) => {
              if (isEditing) {
                handleContentChange(e.currentTarget.textContent || '');
              }
            }}
            onKeyDown={handleKeyDown}
            className="block-content-editable"
          >
            {block.content}
          </div>
        );
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`block-wrapper ${isDragging ? 'is-dragging' : ''} ${isFocused ? 'is-focused' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className={`block-toolbar ${isHovered || isFocused ? 'visible' : ''}`}>
        <button
          className="block-handle"
          {...attributes}
          {...listeners}
        >
          <GripVertical size={14} />
        </button>
        <span className="block-type-indicator">
          {blockIcons[block.type] || <Type size={14} />}
        </span>
      </div>

      <div className="block-content" onClick={onStartEdit}>
        {isCollapsed ? (
          <div className="block-collapsed-preview">
            <button onClick={() => setIsCollapsed(false)} className="block-expand-btn">
              <ChevronRight size={14} />
            </button>
            <span>{block.content?.substring(0, 50) || 'Empty block'}...</span>
          </div>
        ) : (
          renderBlockContent()
        )}
      </div>

      <div className={`block-actions ${isHovered || isFocused ? 'visible' : ''}`}>
        <button onClick={() => setIsCollapsed(!isCollapsed)} title="Collapse">
          {isCollapsed ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>
        <button onClick={onDuplicate} title="Duplicate">
          <Copy size={14} />
        </button>
        <button onClick={onAddBelow} title="Add block below">
          <Plus size={14} />
        </button>
        <div className="block-actions-more" ref={menuRef}>
          <button onClick={() => setShowMenu(!showMenu)}>
            <MoreHorizontal size={14} />
          </button>
          {showMenu && (
            <div className="block-actions-menu">
              <button onClick={onMoveUp}>
                Move Up
              </button>
              <button onClick={onMoveDown}>
                Move Down
              </button>
              <button onClick={onDelete} className="danger">
                <Trash2 size={14} /> Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Block;
