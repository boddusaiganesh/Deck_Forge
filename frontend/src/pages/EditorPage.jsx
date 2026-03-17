import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDeckStore } from '../stores/deckStore';
import { useUIStore } from '../stores/uiStore';
import { 
  ArrowLeft, Save, Download, Share2, Settings, 
  Plus, Trash2, Copy, Undo, Redo, Play, Layout,
  Palette, Type, Image as ImageIcon, MessageSquare,
  Loader2, Sparkles, ChevronLeft, ChevronRight,
  MoreVertical, Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import BlockEditor from '../components/editor/BlockEditor';
import AIChatPanel from '../components/AIChatPanel';

const THEMES = [
  { id: 'midnight', name: 'Midnight', colors: { primary: '#6366f1', background: '#0a0a0f' } },
  { id: 'ocean', name: 'Ocean', colors: { primary: '#0ea5e9', background: '#0c1929' } },
  { id: 'forest', name: 'Forest', colors: { primary: '#22c55e', background: '#0a1f0a' } },
  { id: 'sunset', name: 'Sunset', colors: { primary: '#f97316', background: '#1f0a0a' } },
  { id: 'snow', name: 'Snow', colors: { primary: '#3b82f6', background: '#f8fafc' } },
];

const LAYOUTS = [
  { id: 'title', name: 'Title Slide', icon: Layout },
  { id: 'content', name: 'Content', icon: Type },
  { id: 'two-column', name: 'Two Column', icon: Layout },
  { id: 'image-left', name: 'Image Left', icon: ImageIcon },
  { id: 'image-right', name: 'Image Right', icon: ImageIcon },
  { id: 'image-bg', name: 'Image Background', icon: ImageIcon },
  { id: 'quote', name: 'Quote', icon: MessageSquare },
  { id: 'code', name: 'Code', icon: Type },
  { id: 'bullets', name: 'Bullets', icon: Layout },
  { id: 'comparison', name: 'Comparison', icon: Layout },
  { id: 'centered', name: 'Centered', icon: Type },
];

export default function EditorPage() {
  const { deckId } = useParams();
  const navigate = useNavigate();
  const { 
    currentDeck, 
    loadDeck, 
    createDeck, 
    saveDeck, 
    addCard, 
    updateCard, 
    deleteCard,
    duplicateCard,
    undo,
    redo,
    canUndo,
    canRedo
  } = useDeckStore();
  const { showAI, toggleAI, sidebarOpen, setSidebarOpen, theme, setTheme } = useUIStore();
  
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [activeCardId, setActiveCardId] = useState(null);
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [showLayoutMenu, setShowLayoutMenu] = useState(false);

  useEffect(() => {
    if (deckId === 'new') {
      createDeck({ title: 'Untitled Presentation' });
    } else if (deckId) {
      loadDeck(deckId);
    }
  }, [deckId, createDeck, loadDeck]);

  useEffect(() => {
    if (currentDeck?.cards?.length > 0 && !activeCardId) {
      setActiveCardId(currentDeck.cards[0].id);
    }
  }, [currentDeck, activeCardId]);

  const activeCard = currentDeck?.cards?.find(c => c.id === activeCardId);

  const handleSave = useCallback(async () => {
    if (!currentDeck) return;
    setIsSaving(true);
    try {
      await saveDeck(currentDeck);
      setLastSaved(new Date());
    } finally {
      setIsSaving(false);
    }
  }, [currentDeck, saveDeck]);

  const handleAddCard = (layout = 'content') => {
    const newCard = addCard(layout);
    setActiveCardId(newCard.id);
  };

  const handleExport = async () => {
    // TODO: Implement export
    console.log('Exporting deck...');
  };

  const handlePresent = () => {
    if (currentDeck?.id) {
      navigate(`/present/${currentDeck.id}`);
    }
  };

  const handleKeyDown = useCallback((e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 's') {
      e.preventDefault();
      handleSave();
    }
    if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
      e.preventDefault();
      if (e.shiftKey) {
        redo();
      } else {
        undo();
      }
    }
  }, [handleSave, undo, redo]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  if (!currentDeck) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col">
      <header className="h-14 border-b border-white/10 flex items-center justify-between px-4 flex-shrink-0">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="p-2 text-white/60 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <input
            type="text"
            value={currentDeck.title}
            onChange={(e) => updateCard(activeCardId, { title: e.target.value })}
            className="bg-transparent text-white font-medium focus:outline-none focus:border-b focus:border-indigo-500"
            placeholder="Untitled Presentation"
          />

          <div className="flex items-center gap-1 ml-4">
            <button
              onClick={undo}
              disabled={!canUndo}
              className="p-2 text-white/60 hover:text-white transition-colors disabled:opacity-30"
              title="Undo"
            >
              <Undo className="w-4 h-4" />
            </button>
            <button
              onClick={redo}
              disabled={!canRedo}
              className="p-2 text-white/60 hover:text-white transition-colors disabled:opacity-30"
              title="Redo"
            >
              <Redo className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleAI}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
              showAI ? 'bg-indigo-500 text-white' : 'text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span className="text-sm">AI</span>
          </button>

          <div className="relative">
            <button
              onClick={() => setShowThemeMenu(!showThemeMenu)}
              className="p-2 text-white/60 hover:text-white transition-colors"
              title="Theme"
            >
              <Palette className="w-4 h-4" />
            </button>
            <AnimatePresence>
              {showThemeMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute right-0 top-full mt-2 bg-gray-900 border border-white/10 rounded-xl shadow-xl overflow-hidden z-50"
                >
                  {THEMES.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setTheme(t.id);
                        setShowThemeMenu(false);
                      }}
                      className="flex items-center gap-3 w-full px-4 py-2 text-white hover:bg-white/5 transition-colors"
                    >
                      <div 
                        className="w-4 h-4 rounded-full" 
                        style={{ backgroundColor: t.colors.primary }}
                      />
                      <span>{t.name}</span>
                      {theme === t.id && <Check className="w-4 h-4 ml-auto" />}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-3 py-1.5 text-white/60 hover:text-white transition-colors"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span className="text-sm">{isSaving ? 'Saving...' : 'Save'}</span>
          </button>

          <button
            onClick={handleExport}
            className="p-2 text-white/60 hover:text-white transition-colors"
            title="Export"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            onClick={handlePresent}
            className="flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
          >
            <Play className="w-4 h-4" />
            Present
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className="w-48 border-r border-white/10 overflow-y-auto flex-shrink-0">
          <div className="p-3">
            <button
              onClick={() => setShowLayoutMenu(true)}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-indigo-500/20 text-indigo-400 rounded-lg text-sm font-medium hover:bg-indigo-500/30 transition-colors mb-3"
            >
              <Plus className="w-4 h-4" />
              Add Slide
            </button>

            <div className="space-y-2">
              {currentDeck.cards?.map((card, index) => (
                <div
                  key={card.id}
                  onClick={() => setActiveCardId(card.id)}
                  className={`group relative aspect-video rounded-lg cursor-pointer overflow-hidden border-2 transition-colors ${
                    activeCardId === card.id 
                      ? 'border-indigo-500' 
                      : 'border-white/10 hover:border-white/30'
                  }`}
                >
                  <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
                    <span className="text-white/30 text-xs">{index + 1}</span>
                  </div>
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        duplicateCard(card.id);
                      }}
                      className="p-1 bg-white/10 rounded text-white/80 hover:bg-white/20"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteCard(card.id);
                      }}
                      className="p-1 bg-white/10 rounded text-red-400 hover:bg-red-500/20"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <main className="flex-1 flex">
          <div className="flex-1 flex items-center justify-center p-8 overflow-auto">
            <div 
              className="aspect-video w-full max-w-4xl bg-white rounded-lg shadow-2xl overflow-hidden"
              style={{ backgroundColor: THEMES.find(t => t.id === theme)?.colors.background || '#0a0a0f' }}
            >
              {activeCard && (
                <BlockEditor 
                  card={activeCard} 
                  onChange={(updates) => updateCard(activeCardId, updates)}
                  theme={THEMES.find(t => t.id === theme)}
                />
              )}
            </div>
          </div>

          <AnimatePresence>
            {showAI && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 400, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                className="border-l border-white/10 overflow-hidden"
              >
                <AIChatPanel />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      <AnimatePresence>
        {showLayoutMenu && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setShowLayoutMenu(false)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-gray-900 border border-white/10 rounded-2xl p-6 max-w-2xl w-full mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold text-white mb-4">Choose a layout</h3>
              <div className="grid grid-cols-4 gap-3">
                {LAYOUTS.map((layout) => (
                  <button
                    key={layout.id}
                    onClick={() => {
                      handleAddCard(layout.id);
                      setShowLayoutMenu(false);
                    }}
                    className="flex flex-col items-center gap-2 p-4 bg-gray-800 rounded-xl hover:bg-gray-700 transition-colors"
                  >
                    <layout.icon className="w-6 h-6 text-white/60" />
                    <span className="text-xs text-white/60 text-center">{layout.name}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
