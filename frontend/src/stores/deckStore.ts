// frontend/src/stores/deckStore.ts
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { Deck, Card, Block, OutlineItem, GenerationProgress, ThemeConfig, AutoSaveState, GenerationOutline } from '../types';
import { api } from '../services/api';

const generateId = () => crypto.randomUUID();

interface DeckState {
  // All decks
  decks: Deck[];
  isLoading: boolean;

  // Current Deck (consolidated - use only 'deck')
  deck: Deck | null;
  activeCardId: string | null;
  activeBlockId: string | null;
  selectedBlockIds: string[];

  // Generation
  outline: OutlineItem[];
  generationProgress: GenerationProgress | null;
  isGenerating: boolean;

  // History
  undoStack: Deck[];
  redoStack: Deck[];

  // Auto-save
  autoSaveState: AutoSaveState;
  lastSavedVersion: number;

  // Computed
  canUndo: boolean;
  canRedo: boolean;

  // Actions
  loadDecks: () => Promise<void>;
  loadDeck: (deckId: string) => Promise<Deck | null>;
  createDeck: (data?: Partial<Deck>) => Deck;
  saveDeck: (deck?: Deck) => Promise<void>;
  deleteDeck: (deckId: string) => Promise<void>;
  setDeck: (deck: Deck | null) => void;
  updateDeckTitle: (title: string) => void;
  updateTheme: (theme: ThemeConfig) => void;

  // Card operations
  setActiveCard: (cardId: string) => void;
  addCard: (card?: Partial<Card>, afterCardId?: string) => Card;
  updateCard: (cardId: string, updates: Partial<Card>) => void;
  deleteCard: (cardId: string) => void;
  reorderCards: (fromIndex: number, toIndex: number) => void;
  duplicateCard: (cardId: string) => void;
  moveCard: (cardId: string, newIndex: number) => void;
  setCardLayout: (cardId: string, layout: string) => void;

  // Block operations
  setActiveBlock: (blockId: string | null) => void;
  addBlock: (cardId: string, block: Partial<Block>, afterBlockId?: string) => void;
  updateBlock: (cardId: string, blockId: string, updates: Partial<Block>) => void;
  deleteBlock: (cardId: string, blockId: string) => void;
  reorderBlocks: (cardId: string, fromIndex: number, toIndex: number) => void;
  moveBlockToCard: (blockId: string, fromCardId: string, toCardId: string) => void;

  // Outline operations
  setOutline: (outline: OutlineItem[]) => void;
  updateOutlineItem: (id: string, updates: Partial<OutlineItem>) => void;
  reorderOutline: (fromIndex: number, toIndex: number) => void;
  toggleOutlineItem: (id: string) => void;

  // History
  undo: () => void;
  redo: () => void;
  saveSnapshot: () => void;

  // Generation
  setGenerationProgress: (progress: GenerationProgress | null) => void;
  appendGeneratedCard: (card: Card) => void;
  clearGeneration: () => void;
  startGeneration: (outline: OutlineItem[]) => void;

  // Selection
  selectBlock: (blockId: string, multi?: boolean) => void;
  clearSelection: () => void;
}

const DEFAULT_THEME: ThemeConfig = {
  id: 'midnight',
  name: 'Midnight',
  colors: {
    background: '#0a0a0f',
    surface: '#111118',
    primary: '#6366f1',
    secondary: '#8b5cf6',
    accent: '#06b6d4',
    text_primary: '#ffffff',
    text_secondary: '#94a3b8',
    text_muted: '#64748b',
    border: '#1e293b',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
  },
  fonts: {
    heading: 'Inter',
    body: 'Inter',
    mono: 'Fira Code',
  },
  mode: 'dark',
};

const createDefaultCard = (layout = 'full'): Card => ({
  id: generateId(),
  deck_id: '',
  order: 0,
  layout: layout as any,
  background: { type: 'solid', value: '#0a0a0f' },
  blocks: [],
  speaker_notes: '',
  transition: { type: 'fade', duration: 300 },
  metadata: {},
});

const createDefaultDeck = (data?: Partial<Deck>): Deck => ({
  id: generateId(),
  user_id: '',
  title: data?.title || 'Untitled Presentation',
  description: '',
  theme: data?.theme || DEFAULT_THEME,
  cards: [],
  metadata: {},
  card_count: 0,
  is_deleted: false,
  version: 1,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  ...data,
});

export const useDeckStore = create<DeckState>()(
  devtools(
    persist(
      immer((set, get) => ({
        decks: [],
        isLoading: false,
        deck: null,
        activeCardId: null,
        activeBlockId: null,
        selectedBlockIds: [],
        outline: [],
        generationProgress: null,
        isGenerating: false,
        undoStack: [],
        redoStack: [],
        autoSaveState: {
          status: 'saved',
          lastSavedAt: null,
          retryCount: 0,
        },
        lastSavedVersion: 0,
        canUndo: false,
        canRedo: false,

        loadDecks: async () => {
          set({ isLoading: true });
          try {
            const decks = await api.getDecks();
            set({ decks, isLoading: false });
          } catch {
            set({ isLoading: false });
          }
        },

        loadDeck: async (deckId) => {
          set({ isLoading: true });
          try {
            const deck = await api.getDeck(deckId);
            set({ 
              deck: deck, 
              activeCardId: deck.cards?.[0]?.id || deck.slides?.[0]?.id || null,
              isLoading: false,
              lastSavedVersion: deck.version || 0,
            });
            return deck;
          } catch {
            set({ isLoading: false });
            return null;
          }
        },

        createDeck: (data) => {
          const newDeck = createDefaultDeck(data);
          const newCard = createDefaultCard('full');
          newCard.deck_id = newDeck.id;
          newCard.order = 0;
          
          set((state) => {
            state.deck = { ...newDeck, cards: [newCard] };
            state.activeCardId = newCard.id;
            state.undoStack = [];
            state.redoStack = [];
          });
          
          return newDeck;
        },

        saveDeck: async (deckToSave) => {
          const deck = deckToSave || get().deck;
          if (!deck) return;
          
          set((state) => {
            state.autoSaveState = { ...state.autoSaveState, status: 'saving' };
          });
          
          try {
            const slides = deck.cards || deck.slides || [];
            const result = await api.updateDeck(deck.id, {
              title: deck.title,
              theme: deck.theme,
              slides,
              version: deck.version,
            });
            
            set((state) => {
              state.autoSaveState = {
                status: 'saved',
                lastSavedAt: new Date(),
                retryCount: 0,
              };
              state.lastSavedVersion = result.version || state.lastSavedVersion + 1;
              if (state.deck) {
                state.deck.version = result.version || state.lastSavedVersion;
              }
            });
          } catch (error: any) {
            if (error.status === 409) {
              // Version conflict - server has newer version
              set((state) => {
                state.autoSaveState = {
                  status: 'error',
                  lastSavedAt: new Date(),
                  retryCount: 0,
                };
              });
              console.error('Version conflict - deck was modified by another session');
            } else {
              const retryCount = get().autoSaveState.retryCount + 1;
              if (retryCount <= 3) {
                set((state) => {
                  state.autoSaveState = {
                    status: 'error',
                    lastSavedAt: new Date(),
                    retryCount,
                  };
                });
                // Exponential backoff retry
                setTimeout(() => get().saveDeck(deck), Math.pow(2, retryCount) * 1000);
              } else {
                set((state) => {
                  state.autoSaveState = {
                    status: 'error',
                    lastSavedAt: new Date(),
                    retryCount: 0,
                  };
                });
              }
            }
          }
        },

        deleteDeck: async (deckId) => {
          try {
            await api.deleteDeck(deckId);
            set((state) => {
              state.decks = state.decks.filter((d) => d.id !== deckId);
              if (state.deck?.id === deckId) {
                state.deck = null;
              }
            });
          } catch (error) {
            console.error('Failed to delete deck:', error);
          }
        },

        setDeck: (deck) => set((state) => {
          state.deck = deck;
          state.activeCardId = deck?.cards?.[0]?.id || deck?.slides?.[0]?.id || null;
          state.undoStack = [];
          state.redoStack = [];
          state.lastSavedVersion = deck?.version || 0;
          state.autoSaveState = {
            status: 'saved',
            lastSavedAt: new Date(),
            retryCount: 0,
          };
        }),

        updateDeckTitle: (title) => set((state) => {
          if (state.deck) {
            state.deck.title = title;
            state.deck.updated_at = new Date().toISOString();
          }
        }),

        updateTheme: (theme) => set((state) => {
          if (state.deck) {
            state.deck.theme = theme;
          }
        }),

        setActiveCard: (cardId) => set((state) => {
          state.activeCardId = cardId;
          state.activeBlockId = null;
          state.selectedBlockIds = [];
        }),

        addCard: (cardData, afterCardId) => {
          const newCard = createDefaultCard();
          if (cardData?.layout) newCard.layout = cardData.layout as any;
          if (cardData?.background) newCard.background = cardData.background as any;
          if (cardData?.blocks) newCard.blocks = cardData.blocks;
          if (cardData?.speaker_notes) newCard.speaker_notes = cardData.speaker_notes;
          
          set((state) => {
            const deck = state.deck;
            if (!deck) return;
            
            // Support both 'cards' and 'slides' keys
            const cards = deck.cards || deck.slides || [];
            
            const insertIndex = afterCardId
              ? cards.findIndex((c) => c.id === afterCardId) + 1
              : cards.length;

            newCard.deck_id = deck.id;
            newCard.order = insertIndex;
            
            cards.splice(insertIndex, 0, newCard);
            cards.forEach((c, i) => { c.order = i; });
            
            if (deck.cards) deck.cards = cards;
            else deck.slides = cards;
            
            state.activeCardId = newCard.id;
          });
          
          return newCard;
        },

        updateCard: (cardId, updates) => set((state) => {
          const deck = state.deck;
          if (!deck) return;
          const cards = deck.cards || deck.slides || [];
          const card = cards.find((c) => c.id === cardId);
          if (card) {
            Object.assign(card, updates);
          }
        }),

        deleteCard: (cardId) => set((state) => {
          const deck = state.deck;
          if (!deck || (deck.cards || deck.slides || []).length <= 1) return;
          
          const cards = deck.cards || deck.slides || [];
          const index = cards.findIndex((c) => c.id === cardId);
          cards.splice(index, 1);
          cards.forEach((c, i) => { c.order = i; });

          if (state.activeCardId === cardId) {
            state.activeCardId = cards[Math.min(index, cards.length - 1)]?.id || null;
          }
        }),

        reorderCards: (fromIndex, toIndex) => set((state) => {
          const deck = state.deck;
          if (!deck) return;
          const cards = deck.cards || deck.slides || [];
          if (fromIndex === toIndex) return;
          
          const [moved] = cards.splice(fromIndex, 1);
          cards.splice(toIndex, 0, moved);
          cards.forEach((c, i) => { c.order = i; });
        }),

        duplicateCard: (cardId) => set((state) => {
          const deck = state.deck;
          if (!deck) return;
          const cards = deck.cards || deck.slides || [];
          const card = cards.find((c) => c.id === cardId);
          if (!card) return;

          const newCard: Card = {
            ...JSON.parse(JSON.stringify(card)),
            id: generateId(),
            blocks: card.blocks.map((b) => ({ ...b, id: generateId() })),
          };

          const index = cards.findIndex((c) => c.id === cardId);
          cards.splice(index + 1, 0, newCard);
          cards.forEach((c, i) => { c.order = i; });
          state.activeCardId = newCard.id;
        }),

        moveCard: (cardId, newIndex) => set((state) => {
          const deck = state.deck;
          if (!deck) return;
          const cards = deck.cards || deck.slides || [];
          const currentIndex = cards.findIndex((c) => c.id === cardId);
          if (currentIndex === -1 || currentIndex === newIndex) return;

          const [movedCard] = cards.splice(currentIndex, 1);
          cards.splice(newIndex, 0, movedCard);
          cards.forEach((c, i) => { c.order = i; });
        }),

        setCardLayout: (cardId, layout) => set((state) => {
          const deck = state.deck;
          if (!deck) return;
          const cards = deck.cards || deck.slides || [];
          const card = cards.find((c) => c.id === cardId);
          if (card) {
            card.layout = layout as any;
          }
        }),

        setActiveBlock: (blockId) => set((state) => {
          state.activeBlockId = blockId;
        }),

        addBlock: (cardId, blockData, afterBlockId) => set((state) => {
          const deck = state.deck;
          if (!deck) return;
          const cards = deck.cards || deck.slides || [];
          const card = cards.find((c) => c.id === cardId);
          if (!card) return;

          const insertIndex = afterBlockId
            ? card.blocks.findIndex((b) => b.id === afterBlockId) + 1
            : card.blocks.length;

          const newBlock: Block = {
            id: generateId(),
            type: blockData.type || 'text',
            content: blockData.content || { html: '' },
            style: blockData.style || { alignment: 'left' },
            order: insertIndex,
            ...blockData,
          };

          card.blocks.splice(insertIndex, 0, newBlock);
          card.blocks.forEach((b, i) => { b.order = i; });
          state.activeBlockId = newBlock.id;
        }),

        updateBlock: (cardId, blockId, updates) => set((state) => {
          const deck = state.deck;
          if (!deck) return;
          const cards = deck.cards || deck.slides || [];
          const card = cards.find((c) => c.id === cardId);
          if (!card) return;

          const block = card.blocks.find((b) => b.id === blockId);
          if (block) {
            Object.assign(block, updates);
          }
        }),

        deleteBlock: (cardId, blockId) => set((state) => {
          const deck = state.deck;
          if (!deck) return;
          const cards = deck.cards || deck.slides || [];
          const card = cards.find((c) => c.id === cardId);
          if (!card || card.blocks.length <= 1) return;

          const index = card.blocks.findIndex((b) => b.id === blockId);
          card.blocks.splice(index, 1);
          card.blocks.forEach((b, i) => { b.order = i; });

          if (state.activeBlockId === blockId) {
            state.activeBlockId = null;
          }
        }),

        reorderBlocks: (cardId, fromIndex, toIndex) => set((state) => {
          const deck = state.deck;
          if (!deck) return;
          const cards = deck.cards || deck.slides || [];
          const card = cards.find((c) => c.id === cardId);
          if (!card || fromIndex === toIndex) return;

          const [moved] = card.blocks.splice(fromIndex, 1);
          card.blocks.splice(toIndex, 0, moved);
          card.blocks.forEach((b, i) => { b.order = i; });
        }),

        moveBlockToCard: (blockId, fromCardId, toCardId) => set((state) => {
          const deck = state.deck;
          if (!deck || fromCardId === toCardId) return;
          const cards = deck.cards || deck.slides || [];
          const fromCard = cards.find((c) => c.id === fromCardId);
          const toCard = cards.find((c) => c.id === toCardId);
          if (!fromCard || !toCard) return;

          const blockIndex = fromCard.blocks.findIndex((b) => b.id === blockId);
          if (blockIndex === -1) return;

          const [block] = fromCard.blocks.splice(blockIndex, 1);
          block.card_id = toCardId;
          toCard.blocks.push(block);

          fromCard.blocks.forEach((b, i) => { b.order = i; });
          toCard.blocks.forEach((b, i) => { b.order = i; });
        }),

        setOutline: (outline) => set((state) => {
          state.outline = outline;
        }),

        updateOutlineItem: (id, updates) => set((state) => {
          const item = state.outline.find((o) => o.id === id);
          if (item) {
            Object.assign(item, updates);
          }
        }),

        reorderOutline: (fromIndex, toIndex) => set((state) => {
          if (fromIndex === toIndex) return;
          const [moved] = state.outline.splice(fromIndex, 1);
          state.outline.splice(toIndex, 0, moved);
          state.outline.forEach((o, i) => { o.order = i; });
        }),

        toggleOutlineItem: (id) => set((state) => {
          const item = state.outline.find((o) => o.id === id);
          if (item) {
            item.enabled = !item.enabled;
          }
        }),

        saveSnapshot: () => set((state) => {
          const deck = state.deck;
          if (!deck) return;
          state.undoStack.push(JSON.parse(JSON.stringify(deck)));
          if (state.undoStack.length > 50) state.undoStack.shift();
          state.redoStack = [];
          state.canUndo = state.undoStack.length > 0;
          state.canRedo = false;
        }),

        undo: () => set((state) => {
          const deck = state.deck;
          if (state.undoStack.length === 0 || !deck) return;
          const current = JSON.parse(JSON.stringify(deck));
          state.redoStack.push(current);
          const previous = state.undoStack.pop()!;
          state.deck = previous;
          state.canUndo = state.undoStack.length > 0;
          state.canRedo = true;
        }),

        redo: () => set((state) => {
          const deck = state.deck;
          if (state.redoStack.length === 0 || !deck) return;
          const current = JSON.parse(JSON.stringify(deck));
          state.undoStack.push(current);
          const next = state.redoStack.pop()!;
          state.deck = next;
          state.canUndo = true;
          state.canRedo = state.redoStack.length > 0;
        }),

        setGenerationProgress: (progress) => set((state) => {
          state.generationProgress = progress;
          state.isGenerating = progress?.status === 'generating' || progress?.status === 'outline';
        }),

        appendGeneratedCard: (card) => set((state) => {
          if (!state.deck) {
            state.deck = createDefaultDeck({ cards: [] });
          }
          const cards = state.deck.cards || state.deck.slides || [];
          cards.push(card);
          if (state.deck.cards) state.deck.cards = cards;
          else state.deck.slides = cards;
          state.activeCardId = card.id;
        }),

        clearGeneration: () => set((state) => {
          state.generationProgress = null;
          state.isGenerating = false;
          state.outline = [];
        }),

        startGeneration: (outline) => set((state) => {
          state.outline = outline;
          state.isGenerating = true;
          state.generationProgress = {
            status: 'generating',
            current_card: 0,
            total_cards: outline.filter(o => o.enabled).length,
            message: 'Starting generation...',
          };
        }),

        selectBlock: (blockId, multi = false) => set((state) => {
          if (multi) {
            if (state.selectedBlockIds.includes(blockId)) {
              state.selectedBlockIds = state.selectedBlockIds.filter(id => id !== blockId);
            } else {
              state.selectedBlockIds.push(blockId);
            }
          } else {
            state.selectedBlockIds = [blockId];
          }
        }),

        clearSelection: () => set((state) => {
          state.selectedBlockIds = [];
        }),
      })),
      { name: 'deckforge-deck' }
    )
  )
);

// ─── AUTO-SAVE HOOK ───────────────────────────────────────────────────────────

let saveTimeout: NodeJS.Timeout | null = null;

export function useAutoSave() {
  const deck = useDeckStore((state) => state.deck);
  const saveDeck = useDeckStore((state) => state.saveDeck);
  const autoSaveState = useDeckStore((state) => state.autoSaveState);
  
  const triggerAutoSave = () => {
    if (saveTimeout) {
      clearTimeout(saveTimeout);
    }
    // Debounce: save 1.5 seconds after last change
    saveTimeout = setTimeout(() => {
      saveDeck();
    }, 1500);
  };
  
  // Save before tab close
  if (typeof window !== 'undefined') {
    window.addEventListener('beforeunload', (e) => {
      if (autoSaveState.status === 'saving' || autoSaveState.status === 'unsaved') {
        e.preventDefault();
        saveDeck();
        // Use sendBeacon for synchronous save
        if (deck) {
          navigator.sendBeacon(`${import.meta.env.VITE_API_BASE_URL}/api/decks/${deck.id}`, 
            JSON.stringify({
              title: deck.title,
              theme: deck.theme,
              slides: deck.cards || deck.slides || [],
            })
          );
        }
      }
    });
  }
  
  return { triggerAutoSave, autoSaveState, saveDeck };
}

// ─── GENERATION SERVICE ──────────────────────────────────────────────────────

export async function generateOutline(config: {
  topic: string;
  context?: string;
  num_cards: number;
  audience: string;
  style: string;
  tone: string;
  model?: string;
  language?: string;
}): Promise<OutlineItem[]> {
  const response = await api.generateOutline(config);
  return response.outline;
}

export async function generateCards(
  outline: OutlineItem[],
  theme: ThemeConfig,
  config: {
    topic: string;
    context?: string;
    audience: string;
    style: string;
    tone: string;
    include_images: boolean;
    include_charts: boolean;
    include_speaker_notes: boolean;
  },
  onProgress?: (progress: GenerationProgress) => void,
  onCard?: (card: Card) => void,
  onComplete?: (cards: Card[]) => void,
  onError?: (error: string) => void
): Promise<void> {
  const store = useDeckStore.getState();
  store.startGeneration(outline);
  
  try {
    const response = await api.generateCards(outline, theme, config);
    
    const reader = response.body?.getReader();
    if (!reader) throw new Error('No response body');
    
    const decoder = new TextDecoder();
    let buffer = '';
    const allCards: Card[] = [];
    
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      buffer += decoder.decode(value, { stream: true });
      
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';
      
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const event = JSON.parse(line.slice(6));
            
            switch (event.type) {
              case 'progress':
                onProgress?.(event.data);
                store.setGenerationProgress(event.data);
                break;
              case 'card':
                onCard?.(event.data);
                store.appendGeneratedCard(event.data);
                allCards.push(event.data);
                break;
              case 'complete':
                onComplete?.(event.data.cards);
                store.setGenerationProgress({
                  status: 'complete',
                  current_card: event.data.cards.length,
                  total_cards: event.data.cards.length,
                  message: 'Generation complete!',
                });
                break;
              case 'error':
                onError?.(event.data.message);
                store.setGenerationProgress({
                  status: 'error',
                  current_card: 0,
                  total_cards: 0,
                  message: event.data.message,
                });
                break;
            }
          } catch (e) {
            console.error('Failed to parse SSE event:', e);
          }
        }
      }
    }
    
  } catch (error: any) {
    const message = error.message || 'Generation failed';
    onError?.(message);
    store.setGenerationProgress({
      status: 'error',
      current_card: 0,
      total_cards: 0,
      message,
    });
    throw error;
  }
}
