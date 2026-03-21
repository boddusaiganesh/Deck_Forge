// frontend/src/components/editor/SortableBlockList.tsx
import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { 
  GripVertical, Trash2, Plus, ChevronDown, ChevronRight,
  Type, Heading1, Image, List, ListOrdered, Quote,
  Code, BarChart3, Table, Clock, GitCompare, AlertCircle,
  Calculator, MousePointerClick, Minus, Video, Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import TipTapBlockEditor from '../../editor/TipTapBlockEditor';
import type { Block } from '../../types';

interface SortableBlockListProps {
  blocks: Block[];
  cardId: string;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onUpdate: (blockId: string, updates: Partial<Block>) => void;
  onDelete: (blockId: string) => void;
  onAdd: (afterBlockId?: string) => void;
  activeBlockId?: string | null;
  onSelectBlock: (blockId: string) => void;
}

const BLOCK_ICONS: Record<string, any> = {
  text: Type,
  heading: Heading1,
  'bulleted-list': List,
  'numbered-list': ListOrdered,
  image: Image,
  video: Video,
  embed: Globe,
  chart: BarChart3,
  table: Table,
  code: Code,
  quote: Quote,
  callout: AlertCircle,
  divider: Minus,
  stat: BarChart3,
  timeline: Clock,
  comparison: GitCompare,
  equation: Calculator,
  button: MousePointerClick,
  columns: List,
};

interface SortableBlockItemProps {
  block: Block;
  isActive: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<Block>) => void;
  onDelete: () => void;
  onAddBelow: () => void;
  isDragging?: boolean;
}

function SortableBlockItem({
  block,
  isActive,
  onSelect,
  onUpdate,
  onDelete,
  onAddBelow,
  isDragging,
}: SortableBlockItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: block.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isSortableDragging ? 0.5 : 1,
  };

  const Icon = BLOCK_ICONS[block.type] || Type;
  const [isExpanded, setIsExpanded] = useState(true);

  const handleContentChange = (content: string) => {
    onUpdate({ content });
  };

  const renderBlockContent = () => {
    switch (block.type) {
      case 'heading':
        return (
          <div className="flex items-center gap-2">
            <select
              value={block.properties?.level || 1}
              onChange={(e) => onUpdate({ properties: { ...block.properties, level: parseInt(e.target.value) } })}
              className="bg-transparent border border-white/20 rounded px-2 py-1 text-sm text-white"
            >
              <option value={1}>H1</option>
              <option value={2}>H2</option>
              <option value={3}>H3</option>
              <option value={4}>H4</option>
            </select>
            <input
              type="text"
              value={block.content || ''}
              onChange={(e) => onUpdate({ content: e.target.value })}
              className="flex-1 bg-transparent text-xl font-bold text-white focus:outline-none"
              placeholder="Heading text..."
            />
          </div>
        );

      case 'text':
        return (
          <TipTapBlockEditor
            content={block.content || ''}
            onChange={handleContentChange}
            placeholder="Start typing..."
            showMenu={isActive}
          />
        );

      case 'bulleted-list':
      case 'numbered-list':
        const items = block.properties?.items || [];
        return (
          <div className="space-y-2">
            {items.map((item: string, idx: number) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="text-white/40">{block.type === 'bulleted-list' ? '•' : `${idx + 1}.`}</span>
                <input
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const newItems = [...items];
                    newItems[idx] = e.target.value;
                    onUpdate({ properties: { ...block.properties, items: newItems } });
                  }}
                  className="flex-1 bg-transparent text-white focus:outline-none"
                />
              </div>
            ))}
            <button
              onClick={() => onUpdate({ properties: { ...block.properties, items: [...items, ''] } })}
              className="text-white/40 hover:text-white text-sm flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add item
            </button>
          </div>
        );

      case 'image':
        return (
          <div className="space-y-2">
            <input
              type="text"
              value={block.properties?.url || ''}
              onChange={(e) => onUpdate({ properties: { ...block.properties, url: e.target.value } })}
              className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-white text-sm"
              placeholder="Image URL or search query..."
            />
            {block.properties?.url && (
              <img
                src={block.properties.url}
                alt={block.properties.alt || ''}
                className="max-h-48 rounded-lg object-cover"
              />
            )}
          </div>
        );

      case 'stat':
        const stats = block.properties?.stats || [];
        return (
          <div className="grid grid-cols-4 gap-4">
            {stats.map((stat: { value: string; label: string }, idx: number) => (
              <div key={idx} className="bg-white/5 rounded-lg p-4 text-center">
                <input
                  type="text"
                  value={stat.value}
                  onChange={(e) => {
                    const newStats = [...stats];
                    newStats[idx] = { ...stat, value: e.target.value };
                    onUpdate({ properties: { ...block.properties, stats: newStats } });
                  }}
                  className="bg-transparent text-2xl font-bold text-center text-white w-full"
                />
                <input
                  type="text"
                  value={stat.label}
                  onChange={(e) => {
                    const newStats = [...stats];
                    newStats[idx] = { ...stat, label: e.target.value };
                    onUpdate({ properties: { ...block.properties, stats: newStats } });
                  }}
                  className="bg-transparent text-sm text-center text-white/60 w-full mt-1"
                />
              </div>
            ))}
          </div>
        );

      case 'quote':
        return (
          <div className="space-y-2">
            <textarea
              value={block.properties?.quote_text || ''}
              onChange={(e) => onUpdate({ properties: { ...block.properties, quote_text: e.target.value } })}
              className="w-full bg-transparent text-lg text-white italic border-none focus:outline-none resize-none"
              placeholder="Enter quote..."
              rows={3}
            />
            <input
              type="text"
              value={block.properties?.quote_author || ''}
              onChange={(e) => onUpdate({ properties: { ...block.properties, quote_author: e.target.value } })}
              className="bg-transparent text-sm text-white/60 w-full"
              placeholder="— Author"
            />
          </div>
        );

      case 'code':
        return (
          <div className="space-y-2">
            <select
              value={block.properties?.language || 'javascript'}
              onChange={(e) => onUpdate({ properties: { ...block.properties, language: e.target.value } })}
              className="bg-transparent border border-white/20 rounded px-2 py-1 text-sm text-white"
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="typescript">TypeScript</option>
              <option value="html">HTML</option>
              <option value="css">CSS</option>
              <option value="json">JSON</option>
            </select>
            <textarea
              value={block.content || ''}
              onChange={(e) => onUpdate({ content: e.target.value })}
              className="w-full bg-[#1a1a2e] border border-white/10 rounded p-4 text-sm font-mono text-white"
              placeholder="// Code here..."
              rows={6}
            />
          </div>
        );

      case 'divider':
        return <hr className="border-white/20" />;

      case 'callout':
        const variants = {
          info: 'bg-blue-500/10 border-blue-500/30',
          warning: 'bg-yellow-500/10 border-yellow-500/30',
          success: 'bg-green-500/10 border-green-500/30',
          error: 'bg-red-500/10 border-red-500/30',
        };
        return (
          <div className={`p-4 rounded-lg border ${variants[block.properties?.variant as keyof typeof variants] || variants.info}`}>
            <input
              type="text"
              value={block.properties?.callout_title || ''}
              onChange={(e) => onUpdate({ properties: { ...block.properties, callout_title: e.target.value } })}
              className="bg-transparent font-semibold text-white w-full mb-2"
              placeholder="Callout title..."
            />
            <textarea
              value={block.content || ''}
              onChange={(e) => onUpdate({ content: e.target.value })}
              className="bg-transparent text-white/80 w-full resize-none"
              placeholder="Callout text..."
              rows={2}
            />
          </div>
        );

      default:
        return (
          <TipTapBlockEditor
            content={block.content || ''}
            onChange={handleContentChange}
            placeholder={`${block.type} content...`}
            showMenu={isActive}
          />
        );
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative rounded-lg border transition-all ${
        isActive 
          ? 'border-indigo-500/50 bg-indigo-500/5' 
          : 'border-transparent hover:border-white/10'
      } ${isDragging ? 'opacity-50' : ''}`}
    >
      {/* Block Header */}
      <div 
        className="flex items-center gap-2 p-2 cursor-pointer"
        onClick={onSelect}
      >
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing p-1 text-white/30 hover:text-white/60"
        >
          <GripVertical className="w-4 h-4" />
        </button>
        
        <button
          onClick={(e) => { e.stopPropagation(); setIsExpanded(!isExpanded); }}
          className="p-1 text-white/40"
        >
          {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>

        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
          isActive ? 'bg-indigo-500/20 text-indigo-400' : 'bg-white/5 text-white/40'
        }`}>
          <Icon className="w-4 h-4" />
        </div>

        <span className="text-sm text-white/60 capitalize">{block.type.replace('-', ' ')}</span>

        <div className="flex-1" />

        {isActive && (
          <div className="flex items-center gap-1">
            <button
              onClick={(e) => { e.stopPropagation(); onAddBelow(); }}
              className="p-1 text-white/40 hover:text-white"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(); }}
              className="p-1 text-white/40 hover:text-red-400"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Block Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="px-4 pb-4"
          >
            {renderBlockContent()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function SortableBlockList({
  blocks,
  cardId,
  onReorder,
  onUpdate,
  onDelete,
  onAdd,
  activeBlockId,
  onSelectBlock,
}: SortableBlockListProps) {
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = blocks.findIndex((b) => b.id === active.id);
      const newIndex = blocks.findIndex((b) => b.id === over.id);
      onReorder(oldIndex, newIndex);
    }

    setActiveId(null);
  };

  const activeBlock = activeId ? blocks.find((b) => b.id === activeId) : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={blocks.map((b) => b.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-2">
          {blocks.map((block) => (
            <SortableBlockItem
              key={block.id}
              block={block}
              isActive={activeBlockId === block.id}
              onSelect={() => onSelectBlock(block.id)}
              onUpdate={(updates) => onUpdate(block.id, updates)}
              onDelete={() => onDelete(block.id)}
              onAddBelow={() => onAdd(block.id)}
            />
          ))}
        </div>
      </SortableContext>

      <DragOverlay>
        {activeBlock ? (
          <div className="opacity-80">
            <SortableBlockItem
              block={activeBlock}
              isActive={true}
              onSelect={() => {}}
              onUpdate={() => {}}
              onDelete={() => {}}
              onAddBelow={() => {}}
              isDragging={true}
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}