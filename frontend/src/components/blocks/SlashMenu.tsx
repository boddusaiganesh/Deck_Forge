import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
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
  Minus,
  Columns,
  FileText,
  CheckSquare,
  MapPin,
  User,
  Star,
  Heart,
  Zap,
  MessageSquare,
  Film,
  Music,
  Link as LinkIcon,
  Check,
  X,
  ArrowRight,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Highlighter,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Text,
} from 'lucide-react';
import { SlashCommand, getAllCommands, searchCommands } from '../../constants/slashCommands';

type SlashCategory = 'basic' | 'media' | 'data' | 'layout' | 'callouts' | 'advanced' | 'ai' | 'typography';

interface SlashMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (command: SlashCommand) => void;
  position: { x: number; y: number };
  searchQuery?: string;
  filterCategory?: SlashCategory | 'all';
}

const categoryIcons: Record<SlashCategory, React.ReactNode> = {
  basic: <FileText size={14} />,
  media: <Image size={14} />,
  data: <BarChart3 size={14} />,
  layout: <Layout size={14} />,
  callouts: <AlertCircle size={14} />,
  advanced: <Code size={14} />,
  ai: <Sparkles size={14} />,
  typography: <Type size={14} />,
};

const categoryColors: Record<SlashCategory, string> = {
  basic: '#3B82F6',
  media: '#8B5CF6',
  data: '#10B981',
  layout: '#F59E0B',
  callouts: '#EF4444',
  advanced: '#6366F1',
  ai: '#EC4899',
  typography: '#64748B',
};

export const SlashMenu: React.FC<SlashMenuProps> = ({
  isOpen,
  onClose,
  onSelect,
  position,
  searchQuery = '',
  filterCategory = 'all',
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SlashCategory | 'all'>('all');
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands = query
    ? searchCommands(query)
    : filterCategory === 'all'
      ? getAllCommands()
      : getAllCommands().filter(cmd => cmd.category === filterCategory);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, filterCategory]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => Math.min(prev + 1, commands.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (commands[selectedIndex]) {
        onSelect(commands[selectedIndex]);
        onClose();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const categories: (SlashCategory | 'all')[] = ['all', 'basic', 'media', 'data', 'layout', 'callouts', 'advanced', 'ai', 'typography'];
      const currentIndex = categories.indexOf(selectedCategory);
      const nextIndex = e.shiftKey
        ? (currentIndex - 1 + categories.length) % categories.length
        : (currentIndex + 1) % categories.length;
      setSelectedCategory(categories[nextIndex]);
    }
  }, [commands, selectedIndex, onSelect, onClose, selectedCategory]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
  };

  if (!isOpen) return null;

  const groupedCommands = commands.reduce((acc, cmd) => {
    if (!acc[cmd.category]) {
      acc[cmd.category] = [];
    }
    acc[cmd.category].push(cmd);
    return acc;
  }, {} as Record<SlashCategory, SlashCommand[]>);

  let flatIndex = 0;

  return (
    <div
      ref={menuRef}
      className="slash-menu"
      style={{
        position: 'fixed',
        left: position.x,
        top: position.y,
        zIndex: 9999,
      }}
    >
      <div className="slash-menu-header">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder="Search blocks..."
          className="slash-menu-search"
        />
      </div>

      <div className="slash-menu-categories">
        {(['all', 'basic', 'media', 'data', 'layout', 'callouts', 'advanced', 'ai'] as const).map(cat => (
          <button
            key={cat}
            className={`slash-menu-category-btn ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat === 'all' ? (
              <Layout size={14} />
            ) : (
              categoryIcons[cat]
            )}
            <span>{cat.charAt(0).toUpperCase() + cat.slice(1)}</span>
          </button>
        ))}
      </div>

      <div className="slash-menu-content">
        {commands.length === 0 ? (
          <div className="slash-menu-empty">
            <span>No matching blocks found</span>
          </div>
        ) : (
          Object.entries(groupedCommands).map(([category, cmds]) => (
            <div key={category} className="slash-menu-group">
              <div
                className="slash-menu-group-header"
                style={{ borderLeftColor: categoryColors[category as SlashCategory] }}
              >
                {categoryIcons[category as SlashCategory]}
                <span>{category.charAt(0).toUpperCase() + category.slice(1)}</span>
              </div>
              {cmds.map((cmd) => {
                const currentIndex = flatIndex++;
                return (
                  <button
                    key={cmd.id}
                    className={`slash-menu-item ${selectedIndex === currentIndex ? 'selected' : ''}`}
                    onClick={() => {
                      onSelect(cmd);
                      onClose();
                    }}
                    onMouseEnter={() => setSelectedIndex(currentIndex)}
                  >
                    <div
                      className="slash-menu-item-icon"
                      style={{ backgroundColor: categoryColors[cmd.category] }}
                    >
                      {React.createElement(
                        getIconForCommand(cmd.id) || Type,
                        { size: 16 }
                      )}
                    </div>
                    <div className="slash-menu-item-content">
                      <span className="slash-menu-item-title">{cmd.title}</span>
                      <span className="slash-menu-item-description">{cmd.description}</span>
                    </div>
                    <div className="slash-menu-item-shortcut">
                      {cmd.shortcut?.split(' ').map((key, i) => (
                        <kbd key={i}>{key}</kbd>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          ))
        )}
      </div>

      <div className="slash-menu-footer">
        <span><kbd>↑↓</kbd> Navigate</span>
        <span><kbd>Enter</kbd> Select</span>
        <span><kbd>Esc</kbd> Close</span>
      </div>
    </div>
  );
};

function getIconForCommand(commandId: string): React.ComponentType<{ size: number }> | null {
  const iconMap: Record<string, React.ComponentType<{ size: number }>> = {
    'heading-1': Type,
    'heading-2': Type,
    'heading-3': Type,
    'text': Text,
    'image': Image,
    'ai-image': Sparkles,
    'bulleted-list': List,
    'numbered-list': List,
    'chart': BarChart3,
    'table': Table,
    'stat': Hash,
    'timeline': Clock,
    'comparison': GitCompare,
    'quote': Quote,
    'callout': AlertCircle,
    'button': MousePointer,
    'code': Code,
    'equation': Calculator,
    'embed': Play,
    'video': Film,
    'divider': Minus,
    'columns': Columns,
    'icon-grid': Layout,
    'ai': Sparkles,
  };
  return iconMap[commandId] || null;
}

export default SlashMenu;
