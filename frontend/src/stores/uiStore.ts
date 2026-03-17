import { create } from 'zustand';
import type { Toast } from '../types';

type ModalType = 'generate' | 'export' | 'share' | 'theme' | 'image-search' | 'template' | null;

interface UIState {
  // Panels
  sidebarOpen: boolean;
  aiPanelOpen: boolean;
  notesPanelOpen: boolean;
  commentsPanelOpen: boolean;
  outlinePanelOpen: boolean;

  // Modals
  activeModal: ModalType;

  // Presentation
  isPresentMode: boolean;
  presentSlideIndex: number;
  isPresenterView: boolean;

  // Editor
  editorTheme: 'light' | 'dark';
  showBlockMenu: boolean;
  blockMenuPosition: { x: number; y: number } | null;

  // Toast
  toasts: Toast[];

  // Auto-save
  saveStatus: 'saved' | 'saving' | 'unsaved' | 'error' | 'offline';
  lastSavedAt: Date | null;

  // Actions
  toggleSidebar: () => void;
  toggleAIPanel: () => void;
  toggleNotesPanel: () => void;
  toggleCommentsPanel: () => void;
  toggleOutlinePanel: () => void;
  openModal: (modal: ModalType) => void;
  closeModal: () => void;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  enterPresentMode: (startIndex?: number) => void;
  exitPresentMode: () => void;
  setEditorTheme: (theme: 'light' | 'dark') => void;
  setBlockMenuPosition: (position: { x: number; y: number } | null) => void;
  setSaveStatus: (status: 'saved' | 'saving' | 'unsaved' | 'error' | 'offline') => void;
  setLastSavedAt: (date: Date | null) => void;
}

const generateId = () => crypto.randomUUID();

export const useUIStore = create<UIState>()((set, get) => ({
  // Initial state
  sidebarOpen: true,
  aiPanelOpen: false,
  notesPanelOpen: false,
  commentsPanelOpen: false,
  outlinePanelOpen: false,
  activeModal: null,
  isPresentMode: false,
  presentSlideIndex: 0,
  isPresenterView: false,
  editorTheme: 'dark',
  showBlockMenu: false,
  blockMenuPosition: null,
  toasts: [],
  saveStatus: 'saved',
  lastSavedAt: null,

  // Actions
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  toggleAIPanel: () => set((state) => ({ aiPanelOpen: !state.aiPanelOpen })),

  toggleNotesPanel: () => set((state) => ({ notesPanelOpen: !state.notesPanelOpen })),

  toggleCommentsPanel: () => set((state) => ({ commentsPanelOpen: !state.commentsPanelOpen })),

  toggleOutlinePanel: () => set((state) => ({ outlinePanelOpen: !state.outlinePanelOpen })),

  openModal: (modal) => set({ activeModal: modal }),

  closeModal: () => set({ activeModal: null }),

  addToast: (toast) => set((state) => {
    const id = generateId();
    const newToast: Toast = { ...toast, id };
    
    // Auto-remove after duration
    setTimeout(() => {
      get().removeToast(id);
    }, toast.duration || 3500);

    return { toasts: [...state.toasts, newToast] };
  }),

  removeToast: (id) => set((state) => ({
    toasts: state.toasts.filter((t) => t.id !== id),
  })),

  enterPresentMode: (startIndex = 0) => set({
    isPresentMode: true,
    presentSlideIndex: startIndex,
  }),

  exitPresentMode: () => set({
    isPresentMode: false,
    presentSlideIndex: 0,
  }),

  setEditorTheme: (theme) => set({ editorTheme: theme }),

  setBlockMenuPosition: (position) => set({
    blockMenuPosition: position,
    showBlockMenu: position !== null,
  }),

  setSaveStatus: (status) => set({ saveStatus: status }),

  setLastSavedAt: (date) => set({ lastSavedAt: date }),
}));
