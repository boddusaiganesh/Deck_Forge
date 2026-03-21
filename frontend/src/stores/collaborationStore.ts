import { create } from 'zustand';
import type { User } from '../types';
import { collaborationApi, collaboration, type Collaborator, type CursorPosition } from '../services/collaboration';

interface ActiveUser {
  id: string;
  name: string;
  avatar?: string;
  color: string;
  cursor?: CursorPosition;
  lastSeen: number;
}

interface CollaborationState {
  deckId: string | null;
  collaborators: Collaborator[];
  activeUsers: Map<string, ActiveUser>;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  currentUserRole: 'owner' | 'editor' | 'viewer' | null;
  localCursor: CursorPosition | null;
  pendingInvites: Array<{ email: string; role: string }>;
  unsavedChanges: boolean;
  lastSyncTime: number;

  connect: (deckId: string) => Promise<void>;
  disconnect: () => void;
  updateLocalCursor: (position: Omit<CursorPosition, 'userId'>) => void;
  inviteCollaborator: (email: string, role: 'viewer' | 'editor') => Promise<void>;
  updateCollaboratorRole: (collaboratorId: string, role: 'viewer' | 'editor' | 'admin') => Promise<void>;
  removeCollaborator: (collaboratorId: string) => Promise<void>;
  refreshCollaborators: () => Promise<void>;
  markAsSaved: () => void;
  clearError: () => void;
}

const COLORS = [
  '#EF4444', '#F97316', '#EAB308', '#22C55E', '#14B8A6',
  '#3B82F6', '#8B5CF6', '#EC4899', '#6366F1', '#10B981',
];

function getColorForUser(userId: string): string {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = ((hash << 5) - hash) + userId.charCodeAt(i);
    hash = hash & hash;
  }
  return COLORS[Math.abs(hash) % COLORS.length];
}

export const useCollaborationStore = create<CollaborationState>((set, get) => ({
  deckId: null,
  collaborators: [],
  activeUsers: new Map(),
  isConnected: false,
  isConnecting: false,
  error: null,
  currentUserRole: null,
  localCursor: null,
  pendingInvites: [],
  unsavedChanges: false,
  lastSyncTime: 0,

  connect: async (deckId: string) => {
    set({ isConnecting: true, error: null });

    try {
      await collaboration.connect(deckId);
      
      const collaborators = await collaborationApi.listCollaborators(deckId);
      
      const userId = JSON.parse(localStorage.getItem('deckforge-auth') || '{}')?.state?.user?.id;
      const currentUserRole = userId === collaborators[0]?.user_id ? 'owner' : 
        (collaborators.find(c => c.user_id === userId)?.role || null);

      set({
        deckId,
        collaborators,
        isConnected: true,
        isConnecting: false,
        currentUserRole: currentUserRole as 'owner' | 'editor' | 'viewer' | null,
        lastSyncTime: Date.now(),
      });

      collaboration.onEvent((event) => {
        switch (event.type) {
          case 'cursor_move':
            set((state) => {
              const newActiveUsers = new Map(state.activeUsers);
              const user = newActiveUsers.get(event.payload.userId) || {
                id: event.payload.userId,
                name: `User ${event.payload.userId.slice(0, 4)}`,
                color: getColorForUser(event.payload.userId),
                lastSeen: Date.now(),
              };
              newActiveUsers.set(event.payload.userId, {
                ...user,
                cursor: event.payload,
                lastSeen: Date.now(),
              });
              return { activeUsers: newActiveUsers };
            });
            break;

          case 'user_join':
            set((state) => {
              const newActiveUsers = new Map(state.activeUsers);
              newActiveUsers.set(event.payload.user.id, {
                ...event.payload.user,
                color: getColorForUser(event.payload.user.id),
                lastSeen: Date.now(),
              });
              return { activeUsers: newActiveUsers };
            });
            break;

          case 'user_leave':
            set((state) => {
              const newActiveUsers = new Map(state.activeUsers);
              newActiveUsers.delete(event.payload.userId);
              return { activeUsers: newActiveUsers };
            });
            break;

          case 'card_update':
          case 'card_add':
          case 'card_delete':
          case 'block_update':
            set({ unsavedChanges: true });
            break;

          case 'sync':
            set({ lastSyncTime: Date.now(), unsavedChanges: false });
            break;
        }
      });

    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to connect',
        isConnecting: false,
      });
    }
  },

  disconnect: () => {
    collaboration.disconnect();
    set({
      deckId: null,
      collaborators: [],
      activeUsers: new Map(),
      isConnected: false,
      isConnecting: false,
      currentUserRole: null,
      localCursor: null,
    });
  },

  updateLocalCursor: (position) => {
    const userId = JSON.parse(localStorage.getItem('deckforge-auth') || '{}')?.state?.user?.id;
    if (!userId) return;

    const cursor: CursorPosition = {
      userId,
      ...position,
      color: getColorForUser(userId),
    };

    set({ localCursor: cursor });
    collaboration.moveCursor(position.cardId, position.x, position.y, cursor.color);
  },

  inviteCollaborator: async (email: string, role: 'viewer' | 'editor') => {
    const { deckId } = get();
    if (!deckId) return;

    try {
      const collaborator = await collaborationApi.inviteCollaborator(deckId, email, role);
      set((state) => ({
        collaborators: [...state.collaborators, collaborator],
        pendingInvites: state.pendingInvites.filter(i => i.email !== email),
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to invite collaborator',
      });
      throw error;
    }
  },

  updateCollaboratorRole: async (collaboratorId: string, role: 'viewer' | 'editor' | 'admin') => {
    try {
      const updated = await collaborationApi.updateCollaborator(collaboratorId, role);
      set((state) => ({
        collaborators: state.collaborators.map(c =>
          c.id === collaboratorId ? { ...c, role: updated.role } : c
        ),
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update role',
      });
      throw error;
    }
  },

  removeCollaborator: async (collaboratorId: string) => {
    try {
      await collaborationApi.removeCollaborator(collaboratorId);
      set((state) => ({
        collaborators: state.collaborators.filter(c => c.id !== collaboratorId),
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to remove collaborator',
      });
      throw error;
    }
  },

  refreshCollaborators: async () => {
    const { deckId } = get();
    if (!deckId) return;

    try {
      const collaborators = await collaborationApi.listCollaborators(deckId);
      set({ collaborators });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to refresh collaborators',
      });
    }
  },

  markAsSaved: () => {
    set({ unsavedChanges: false });
    collaboration.requestSync();
  },

  clearError: () => set({ error: null }),
}));
