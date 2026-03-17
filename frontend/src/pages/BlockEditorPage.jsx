import React, { useState, useCallback } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Box, Plus, GripVertical, Trash2, Copy, MoreVertical,
  ChevronDown, ChevronRight, Image, Type, List, Quote,
  Code, BarChart, Table, Clock, GitBranch, Calculator,
  Play, Link2, Minus, Sparkles, Download, Share2,
  Undo, Redo, Save, Settings, ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useDeckStore } from '../../stores/deckStore';
import { useAuthStore } from '../../stores/authStore';
import BLOCK_COMPONENTS from './BlockComponents';

// Sortable Block Wrapper
function SortableBlock({ block, cardId, isActive, onSelect, onDelete }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const BlockComponent = BLOCK_COMPONENTS[block.type]?.component;
  const Icon = BLOCK_COMPONENTS[block.type]?.icon || Box;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative rounded-lg mb-2 ${isActive ? 'ring-2 ring-indigo-500' : 'hover:ring-1 hover:ring-white/20'}`}
      onClick={() => onSelect(block.id)}
    >
      {/* Block handle */}
      <div
        {...attributes}
        {...listeners}
        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-full pr-2 opacity-0 group-hover:opacity-100 cursor-grab active:cursor-grabbing z-10"
      >
        <div className="bg-white/10 rounded p-1">
          <GripVertical size={14} className="text-white/50" />
        </div>
      </div>

      {/* Block content */}
      <div className="p-4 bg-white/5 rounded-lg border border-white/5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-white/40">
            <Icon size={14} />
            <span className="text-xs uppercase">{block.type.replace('_', ' ')}</span>
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(cardId, block.id); }}
              className="p-1 hover:bg-red-500/20 rounded text-white/40 hover:text-red-400"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
        {BlockComponent ? (
          <BlockComponent
            {...block.content}
            onChange={(content) => {
              const store = useDeckStore.getState();
              store.updateBlock(cardId, block.id, { content });
            }}
            onSearch={(query) => {
              // Trigger image search
            }}
          />
        ) : (
          <div className="text-white/40 text-sm">Unknown block type: {block.type}</div>
        )}
      </div>
    </div>
  );
}

// Block Menu
function BlockMenu({ onSelect, onClose }) {
  const blocks = Object.entries(BLOCK_COMPONENTS);
  const categories = {
    'Text': ['heading', 'text', 'bullet_list', 'numbered_list'],
    'Media': ['image', 'video', 'embed'],
    'Data': ['chart', 'table', 'stat_card'],
    'Layout': ['quote', 'callout', 'divider', 'spacer'],
    'Advanced': ['code', 'timeline', 'comparison', 'button', 'equation'],
  };

  return (
    <div className="absolute z-50 bg-gray-900 border border-white/20 rounded-lg shadow-xl w-64 max-h-80 overflow-y-auto">
      <div className="p-2">
        {Object.entries(categories).map(([category, types]) => (
          <div key={category} className="mb-2">
            <div className="text-white/40 text-xs uppercase px-2 py-1">{category}</div>
            <div className="grid grid-cols-2 gap-1">
              {types.map(type => {
                const block = BLOCK_COMPONENTS[type];
                if (!block) return null;
                return (
                  <button
                    key={type}
                    onClick={() => { onSelect(type); onClose(); }}
                    className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-white/10 text-left"
                  >
                    <block.icon size={14} className="text-white/60" />
                    <span className="text-white text-sm">{block.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Main Block Editor
export default function BlockEditorPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    deck,
    currentDeck,
    activeCardId,
    setActiveCard,
    addCard,
    deleteCard,
    reorderCards,
    addBlock,
    updateBlock,
    deleteBlock,
    reorderBlocks,
    saveDeck,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useDeckStore();

  const [showBlockMenu, setShowBlockMenu] = useState(false);
  const [blockMenuPosition, setBlockMenuPosition] = useState({ x: 0, y: 0 });
  const [isSaving, setIsSaving] = useState(false);

  const activeDeck = deck || currentDeck;
  const activeCard = activeDeck?.cards?.find(c => c.id === activeCardId);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = activeCard?.blocks?.findIndex(b => b.id === active.id);
    const newIndex = activeCard?.blocks?.findIndex(b => b.id === over.id);

    if (oldIndex !== undefined && newIndex !== undefined) {
      reorderBlocks(activeCardId, oldIndex, newIndex);
    }
  };

  const handleAddBlock = (type) => {
    const blockDef = BLOCK_COMPONENTS[type];
    if (!blockDef || !activeCardId) return;

    addBlock(activeCardId, {
      type,
      content: { ...blockDef.defaultContent },
    });
    setShowBlockMenu(false);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveDeck(activeDeck);
    } finally {
      setIsSaving(false);
    }
  };

  if (!activeDeck) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl text-white mb-4">No deck selected</h2>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-indigo-600 px-6 py-2 rounded-lg text-white"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col">
      {/* Header */}
      <header className="h-14 bg-[#111118] border-b border-white/10 flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-white/60 hover:text-white"
          >
            <ArrowLeft size={18} />
          </button>
          <input
            type="text"
            value={activeDeck.title || 'Untitled'}
            onChange={(e) => {
              const store = useDeckStore.getState();
              store.updateDeckTitle?.(e.target.value);
            }}
            className="bg-transparent text-white font-medium focus:outline-none"
          />
          <span className="text-white/40 text-sm">
            {activeDeck.cards?.length || 0} slides
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={undo} disabled={!canUndo} className="p-2 rounded hover:bg-white/10 disabled:opacity-30">
            <Undo size={16} className="text-white/60" />
          </button>
          <button onClick={redo} disabled={!canRedo} className="p-2 rounded hover:bg-white/10 disabled:opacity-30">
            <Redo size={16} className="text-white/60" />
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded text-white text-sm"
          >
            <Save size={14} />
            {isSaving ? 'Saving...' : 'Save'}
          </button>
          <button className="p-2 rounded hover:bg-white/10">
            <Share2 size={16} className="text-white/60" />
          </button>
          <button className="p-2 rounded hover:bg-white/10">
            <Download size={16} className="text-white/60" />
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Slide Sidebar */}
        <aside className="w-56 bg-[#111118] border-r border-white/10 flex flex-col">
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {activeDeck.cards?.map((card, idx) => (
              <motion.div
                key={card.id}
                onClick={() => setActiveCard(card.id)}
                className={`relative rounded-lg overflow-hidden cursor-pointer transition-all ${
                  card.id === activeCardId
                    ? 'ring-2 ring-indigo-500'
                    : 'hover:ring-1 hover:ring-white/20'
                }`}
              >
                <div className="aspect-video bg-white/5">
                  <div className="w-full h-full flex items-center justify-center text-white/20 text-xs">
                    Slide {idx + 1}
                  </div>
                </div>
                <div className="absolute top-1 left-1 px-1.5 py-0.5 bg-black/50 rounded text-[10px] text-white/60">
                  {idx + 1}
                </div>
              </motion.div>
            ))}
          </div>

          <div className="p-2 border-t border-white/10">
            <button
              onClick={() => addCard()}
              className="w-full flex items-center justify-center gap-2 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white text-sm"
            >
              <Plus size={14} /> Add Slide
            </button>
          </div>
        </aside>

        {/* Main Editor */}
        <main className="flex-1 flex">
          {/* Blocks List */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-3xl mx-auto">
              {/* Card Title */}
              <div className="mb-6">
                <input
                  type="text"
                  value={activeCard?.title || ''}
                  onChange={(e) => {
                    if (activeCardId) {
                      useDeckStore.getState().updateCard(activeCardId, { title: e.target.value });
                    }
                  }}
                  className="w-full bg-transparent text-3xl font-bold text-white focus:outline-none"
                  placeholder="Slide Title"
                />
              </div>

              {/* Blocks */}
              {activeCard?.blocks?.length > 0 ? (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={activeCard.blocks.map(b => b.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {activeCard.blocks.map((block) => (
                      <SortableBlock
                        key={block.id}
                        block={block}
                        cardId={activeCardId}
                        isActive={true}
                        onSelect={() => {}}
                        onDelete={deleteBlock}
                      />
                    ))}
                  </SortableContext>
                </DndContext>
              ) : (
                <div className="text-center py-12 text-white/30">
                  <Box size={48} className="mx-auto mb-4 opacity-30" />
                  <p>No blocks yet</p>
                  <p className="text-sm">Add a block to get started</p>
                </div>
              )}

              {/* Add Block Button */}
              <div className="relative mt-4">
                <button
                  onClick={(e) => {
                    const rect = e.target.getBoundingClientRect();
                    setBlockMenuPosition({ x: rect.left, y: rect.bottom + 8 });
                    setShowBlockMenu(true);
                  }}
                  className="w-full py-3 border-2 border-dashed border-white/20 rounded-lg text-white/40 hover:text-white hover:border-white/40 flex items-center justify-center gap-2 transition-colors"
                >
                  <Plus size={16} /> Add Block
                </button>

                <AnimatePresence>
                  {showBlockMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute left-0 right-0 top-full mt-2 z-50"
                      onClick={() => setShowBlockMenu(false)}
                    >
                      <BlockMenu onSelect={handleAddBlock} onClose={() => setShowBlockMenu(false)} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Right Panel - Properties */}
          <div className="w-72 bg-[#111118] border-l border-white/10 p-4 overflow-y-auto">
            <h3 className="text-white/60 text-xs uppercase mb-4">Properties</h3>
            
            {/* Background */}
            <div className="mb-6">
              <label className="text-white/60 text-sm mb-2 block">Background</label>
              <div className="grid grid-cols-4 gap-2">
                {['from-indigo-600 to-purple-700', 'from-blue-600 to-cyan-600', 'from-violet-600 to-fuchsia-700', 'from-emerald-600 to-teal-700', 'from-rose-600 to-orange-600', 'from-amber-600 to-yellow-600', 'from-pink-600 to-rose-700', 'from-slate-600 to-slate-800'].map((grad, i) => (
                  <button
                    key={i}
                    onClick={() => activeCardId && useDeckStore.getState().updateCard(activeCardId, { background: { type: 'gradient', value: grad } })}
                    className={`w-full h-8 rounded bg-gradient-to-br ${grad}`}
                  />
                ))}
              </div>
            </div>

            {/* Layout */}
            <div className="mb-6">
              <label className="text-white/60 text-sm mb-2 block">Layout</label>
              <select
                value={activeCard?.layout || 'full'}
                onChange={(e) => activeCardId && useDeckStore.getState().updateCard(activeCardId, { layout: e.target.value })}
                className="w-full bg-white/10 text-white px-3 py-2 rounded border border-white/10"
              >
                <option value="full">Full Width</option>
                <option value="two-column">Two Column</option>
                <option value="three-column">Three Column</option>
                <option value="hero-left">Hero Image Left</option>
                <option value="hero-right">Hero Image Right</option>
              </select>
            </div>

            {/* Speaker Notes */}
            <div className="mb-6">
              <label className="text-white/60 text-sm mb-2 block">Speaker Notes</label>
              <textarea
                value={activeCard?.speaker_notes || ''}
                onChange={(e) => activeCardId && useDeckStore.getState().updateCard(activeCardId, { speaker_notes: e.target.value })}
                className="w-full bg-white/10 text-white px-3 py-2 rounded border border-white/10 h-24 resize-none"
                placeholder="Add speaker notes..."
              />
            </div>

            {/* AI Suggestions */}
            <div className="mb-6">
              <button className="w-full flex items-center justify-center gap-2 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg text-white text-sm hover:opacity-90">
                <Sparkles size={14} /> AI Suggestions
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
