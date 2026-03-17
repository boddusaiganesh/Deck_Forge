import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { Deck, Card, Block, OutlineItem, GenerationProgress } from '../types';

interface DeckState {
  // All decks
  decks: Deck[];
  isLoading: boolean;

  // Current Deck
  currentDeck: Deck | null;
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

  // Computed
  canUndo: boolean;
  canRedo: boolean;

  // Actions
  loadDecks: () => Promise<void>;
  loadDeck: (deckId: string) => Promise<Deck | null>;
  createDeck: (data?: Partial<Deck>) => Deck;
  saveDeck: (deck: Deck) => Promise<void>;
  deleteDeck: (deckId: string) => Promise<void>;
  setDeck: (deck: Deck | null) => void;
  updateDeckTitle: (title: string) => void;

  // Card operations
  setActiveCard: (cardId: string) => void;
  addCard: (layout?: string, afterCardId?: string) => Card;
  updateCard: (cardId: string, updates: Partial<Card>) => void;
  deleteCard: (cardId: string) => void;
  reorderCards: (fromIndex: number, toIndex: number) => void;
  duplicateCard: (cardId: string) => void;

  // Block operations
  setActiveBlock: (blockId: string | null) => void;
  addBlock: (cardId: string, block: Block, afterBlockId?: string) => void;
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
}

const generateId = () => crypto.randomUUID();

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const generateId = () => crypto.randomUUID();

const createDefaultCard = (layout = 'content'): Card => ({
  id: generateId(),
  deck_id: '',
  order: 0,
  layout,
  title: '',
  content: '',
  speaker_notes: '',
  background_image: null,
  metadata: {},
  is_deleted: false,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
});

const createDefaultDeck = (data?: Partial<Deck>): Deck => ({
  id: generateId(),
  user_id: '',
  title: data?.title || 'Untitled Presentation',
  theme: data?.theme || {
    id: 'midnight',
    name: 'Midnight',
    colors: {
      background: '#0a0a0f',
      surface: '#111118',
      primary: '#6366f1',
      secondary: '#8b5cf6',
      accent: '#a78bfa',
      text_primary: '#ffffff',
      text_secondary: 'rgba(255,255,255,0.7)',
      text_muted: 'rgba(255,255,255,0.5)',
      border: 'rgba(255,255,255,0.1)',
      success: '#22c55e',
      warning: '#f59e0b',
      error: '#ef4444',
    },
    fonts: {
      heading: 'Inter',
      body: 'Inter',
      mono: 'JetBrains Mono',
    },
  },
  cards: [],
  metadata: {},
  card_count: 0,
  is_deleted: false,
  version: 1,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
});

export const useDeckStore = create<DeckState>()(
  devtools(
    persist(
      immer((set, get) => ({
        decks: [],
        isLoading: false,
        currentDeck: null,
        deck: null,
        activeCardId: null,
        activeBlockId: null,
        selectedBlockIds: [],
        outline: [],
        generationProgress: null,
        isGenerating: false,
        undoStack: [],
        redoStack: [],
        canUndo: false,
        canRedo: false,

        loadDecks: async () => {
          set({ isLoading: true });
          try {
            const token = localStorage.getItem('deckforge-auth');
            const tokenData = token ? JSON.parse(token) : null;
            const response = await fetch(`${API_BASE}/api/decks`, {
              headers: tokenData?.state?.token ? { Authorization: `Bearer ${tokenData.state.token}` } : {},
            });
            if (response.ok) {
              const decks = await response.json();
              set({ decks, isLoading: false });
            } else {
              set({ isLoading: false });
            }
          } catch {
            set({ isLoading: false });
          }
        },

        loadDeck: async (deckId) => {
          set({ isLoading: true });
          try {
            const token = localStorage.getItem('deckforge-auth');
            const tokenData = token ? JSON.parse(token) : null;
            const response = await fetch(`${API_BASE}/api/decks/${deckId}`, {
              headers: tokenData?.state?.token ? { Authorization: `Bearer ${tokenData.state.token}` } : {},
            });
            if (response.ok) {
              const deck = await response.json();
              set({ currentDeck: deck, deck: deck, isLoading: false });
              return deck;
            }
            set({ isLoading: false });
            return null;
          } catch {
            set({ isLoading: false });
            return null;
          }
        },

        createDeck: (data) => {
          const newDeck = createDefaultDeck(data);
          set((state) => {
            state.currentDeck = newDeck;
            state.deck = newDeck;
            state.activeCardId = null;
            state.undoStack = [];
            state.redoStack = [];
          });
          const newCard = createDefaultCard('title');
          newCard.deck_id = newDeck.id;
          newCard.order = 0;
          set((state) => {
            if (state.currentDeck) {
              state.currentDeck.cards.push(newCard);
              state.currentDeck.card_count = 1;
            }
            if (state.deck) {
              state.deck.cards.push(newCard);
              state.deck.card_count = 1;
            }
            state.activeCardId = newCard.id;
          });
          return newDeck;
        },

        saveDeck: async (deck) => {
          try {
            const token = localStorage.getItem('deckforge-auth');
            const tokenData = token ? JSON.parse(token) : null;
            const response = await fetch(`${API_BASE}/api/decks/${deck.id}`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
                ...(tokenData?.state?.token ? { Authorization: `Bearer ${tokenData.state.token}` } : {}),
              },
              body: JSON.stringify(deck),
            });
            if (response.ok) {
              const savedDeck = await response.json();
              set((state) => {
                state.currentDeck = savedDeck;
                state.deck = savedDeck;
                const idx = state.decks.findIndex((d) => d.id === savedDeck.id);
                if (idx >= 0) {
                  state.decks[idx] = savedDeck;
                } else {
                  state.decks.push(savedDeck);
                }
              });
            }
          } catch (error) {
            console.error('Failed to save deck:', error);
          }
        },

        deleteDeck: async (deckId) => {
          try {
            const token = localStorage.getItem('deckforge-auth');
            const tokenData = token ? JSON.parse(token) : null;
            await fetch(`${API_BASE}/api/decks/${deckId}`, {
              method: 'DELETE',
              headers: tokenData?.state?.token ? { Authorization: `Bearer ${tokenData.state.token}` } : {},
            });
            set((state) => {
              state.decks = state.decks.filter((d) => d.id !== deckId);
              if (state.currentDeck?.id === deckId) {
                state.currentDeck = null;
                state.deck = null;
              }
            });
          } catch (error) {
            console.error('Failed to delete deck:', error);
          }
        },

        setDeck: (deck) => set((state) => {
          state.currentDeck = deck;
          state.deck = deck;
          state.activeCardId = deck?.cards[0]?.id || null;
          state.undoStack = [];
          state.redoStack = [];
        }),

        updateDeckTitle: (title) => set((state) => {
          if (state.currentDeck) {
            state.currentDeck.title = title;
            state.currentDeck.updated_at = new Date().toISOString();
          }
          if (state.deck) {
            state.deck.title = title;
            state.deck.updated_at = new Date().toISOString();
          }
        }),

        setActiveCard: (cardId) => set((state) => {
          state.activeCardId = cardId;
          state.activeBlockId = null;
        }),

        addCard: (layoutOrCard, afterCardId) => {
          const newCard = typeof layoutOrCard === 'string' 
            ? createDefaultCard(layoutOrCard) 
            : layoutOrCard;
          
          set((state) => {
            const deck = state.currentDeck || state.deck;
            if (!deck) return;
            get().saveSnapshot();

            const insertIndex = afterCardId
              ? deck.cards.findIndex((c) => c.id === afterCardId) + 1
              : deck.cards.length;

            newCard.deck_id = deck.id;
            newCard.order = insertIndex;
            deck.cards.splice(insertIndex, 0, newCard);
            deck.cards.forEach((c, i) => { c.order = i; });
            state.activeCardId = newCard.id;
            deck.card_count = deck.cards.length;
            
            if (state.currentDeck) {
              state.currentDeck = deck;
            }
            if (state.deck) {
              state.deck = deck;
            }
          });
          
          return newCard;
        },

        updateCard: (cardId, updates) => set((state) => {
          const deck = state.currentDeck || state.deck;
          if (!deck) return;
          const card = deck.cards.find((c) => c.id === cardId);
          if (card) {
            Object.assign(card, updates);
            card.updated_at = new Date().toISOString();
          }
        }),

        deleteCard: (cardId) => set((state) => {
          if (!state.deck || state.deck.cards.length <= 1) return;
          get().saveSnapshot();

          const index = state.deck.cards.findIndex((c) => c.id === cardId);
          state.deck.cards.splice(index, 1);
          state.deck.cards.forEach((c, i) => { c.order = i; });

          if (state.activeCardId === cardId) {
            state.activeCardId = state.deck.cards[Math.min(index, state.deck.cards.length - 1)]?.id || null;
          }
          state.deck.card_count = state.deck.cards.length;
        }),

        reorderCards: (fromIndex, toIndex) => set((state) => {
          if (!state.deck) return;
          get().saveSnapshot();

          const [moved] = state.deck.cards.splice(fromIndex, 1);
          state.deck.cards.splice(toIndex, 0, moved);
          state.deck.cards.forEach((c, i) => { c.order = i; });
        }),

        duplicateCard: (cardId) => set((state) => {
          if (!state.deck) return;
          const card = state.deck.cards.find((c) => c.id === cardId);
          if (!card) return;

          get().saveSnapshot();
          const newCard: Card = {
            ...JSON.parse(JSON.stringify(card)),
            id: generateId(),
            order: card.order + 1,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          newCard.blocks.forEach((b) => {
            b.id = generateId();
            b.card_id = newCard.id;
          });

          state.deck.cards.splice(card.order + 1, 0, newCard);
          state.deck.cards.forEach((c, i) => { c.order = i; });
          state.activeCardId = newCard.id;
        }),

        setActiveBlock: (blockId) => set((state) => {
          state.activeBlockId = blockId;
        }),

        addBlock: (cardId, block, afterBlockId) => set((state) => {
          if (!state.deck) return;
          const card = state.deck.cards.find((c) => c.id === cardId);
          if (!card) return;
          get().saveSnapshot();

          const insertIndex = afterBlockId
            ? card.blocks.findIndex((b) => b.id === afterBlockId) + 1
            : card.blocks.length;

          card.blocks.splice(insertIndex, 0, block);
          card.blocks.forEach((b, i) => { b.order = i; });
          state.activeBlockId = block.id;
        }),

        updateBlock: (cardId, blockId, updates) => set((state) => {
          if (!state.deck) return;
          const card = state.deck.cards.find((c) => c.id === cardId);
          if (!card) return;

          const block = card.blocks.find((b) => b.id === blockId);
          if (!block) return;

          Object.assign(block, updates);
          block.updated_at = new Date().toISOString();
        }),

        deleteBlock: (cardId, blockId) => set((state) => {
          if (!state.deck) return;
          const card = state.deck.cards.find((c) => c.id === cardId);
          if (!card) return;
          get().saveSnapshot();

          const index = card.blocks.findIndex((b) => b.id === blockId);
          card.blocks.splice(index, 1);
          card.blocks.forEach((b, i) => { b.order = i; });

          if (state.activeBlockId === blockId) {
            state.activeBlockId = null;
          }
        }),

        reorderBlocks: (cardId, fromIndex, toIndex) => set((state) => {
          if (!state.deck) return;
          const card = state.deck.cards.find((c) => c.id === cardId);
          if (!card) return;
          get().saveSnapshot();

          const [moved] = card.blocks.splice(fromIndex, 1);
          card.blocks.splice(toIndex, 0, moved);
          card.blocks.forEach((b, i) => { b.order = i; });
        }),

        moveBlockToCard: (blockId, fromCardId, toCardId) => set((state) => {
          if (!state.deck) return;
          const fromCard = state.deck.cards.find((c) => c.id === fromCardId);
          const toCard = state.deck.cards.find((c) => c.id === toCardId);
          if (!fromCard || !toCard) return;
          get().saveSnapshot();

          const blockIndex = fromCard.blocks.findIndex((b) => b.id === blockId);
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
          if (!state.deck) return;
          state.undoStack.push(JSON.parse(JSON.stringify(state.deck)));
          if (state.undoStack.length > 50) state.undoStack.shift();
          state.redoStack = [];
        }),

        undo: () => set((state) => {
          const deck = state.currentDeck || state.deck;
          if (state.undoStack.length === 0 || !deck) return;
          const current = JSON.parse(JSON.stringify(deck));
          state.redoStack.push(current);
          const previous = state.undoStack.pop()!;
          state.currentDeck = previous;
          state.deck = previous;
          state.canUndo = state.undoStack.length > 0;
          state.canRedo = state.redoStack.length > 0;
        }),

        redo: () => set((state) => {
          const deck = state.currentDeck || state.deck;
          if (state.redoStack.length === 0 || !deck) return;
          const current = JSON.parse(JSON.stringify(deck));
          state.undoStack.push(current);
          const next = state.redoStack.pop()!;
          state.currentDeck = next;
          state.deck = next;
          state.canUndo = state.undoStack.length > 0;
          state.canRedo = state.redoStack.length > 0;
        }),

        setGenerationProgress: (progress) => set((state) => {
          state.generationProgress = progress;
          state.isGenerating = progress?.status === 'generating' || progress?.status === 'outline';
        }),

        appendGeneratedCard: (card) => set((state) => {
          if (!state.deck) {
            state.deck = {
              id: generateId(),
              user_id: '',
              title: 'Untitled',
              theme: {
                id: 'default',
                name: 'Default',
                colors: {
                  background: '#0f0f1a',
                  surface: '#1a1a2e',
                  primary: '#6366f1',
                  secondary: '#8b5cf6',
                  accent: '#a78bfa',
                  text_primary: '#ffffff',
                  text_secondary: 'rgba(255,255,255,0.7)',
                  text_muted: 'rgba(255,255,255,0.5)',
                  border: 'rgba(255,255,255,0.1)',
                  success: '#22c55e',
                  warning: '#f59e0b',
                  error: '#ef4444',
                },
                fonts: {
                  heading: 'Inter',
                  body: 'Inter',
                  mono: 'JetBrains Mono',
                },
              },
              cards: [],
              metadata: {},
              card_count: 0,
              is_deleted: false,
              version: 1,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            };
          }
          state.deck.cards.push(card);
          state.deck.card_count = state.deck.cards.length;
        }),

        clearGeneration: () => set((state) => {
          state.generationProgress = null;
          state.isGenerating = false;
          state.outline = [];
        }),
      })),
      { name: 'deckforge-deck' }
    )
  )
);
