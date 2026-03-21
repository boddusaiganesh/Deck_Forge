// frontend/src/services/collaboration.ts
// Real-time collaboration service

import type { User } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export interface Collaborator {
  id: string;
  user_id: string;
  deck_id: string;
  role: 'viewer' | 'editor' | 'admin';
  user?: User;
  invited_at: string;
  accepted_at?: string;
}

export interface CursorPosition {
  userId: string;
  cardId: string;
  x: number;
  y: number;
  color: string;
}

type CollaborationEvent = 
  | { type: 'cursor_move'; payload: CursorPosition }
  | { type: 'card_update'; payload: { cardId: string; changes: Record<string, unknown> } }
  | { type: 'card_add'; payload: { cardId: string; index: number } }
  | { type: 'card_delete'; payload: { cardId: string } }
  | { type: 'block_update'; payload: { cardId: string; blockId: string; changes: Record<string, unknown> } }
  | { type: 'user_join'; payload: { user: User } }
  | { type: 'user_leave'; payload: { userId: string } }
  | { type: 'sync'; payload: { state: Record<string, unknown> } };

type CollaborationHandler = (event: CollaborationEvent) => void;

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('deckforge-auth');
  const tokenData = token ? JSON.parse(token) : null;
  return tokenData?.state?.token 
    ? { 'Authorization': `Bearer ${tokenData.state.token}`, 'Content-Type': 'application/json' }
    : { 'Content-Type': 'application/json' };
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Request failed' }));
    const err: any = new Error(error.detail || 'Request failed');
    err.status = response.status;
    throw err;
  }
  return response.json();
}

class CollaborationService {
  private ws: WebSocket | null = null;
  private deckId: string | null = null;
  private handlers: Set<CollaborationHandler> = new Set();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private sessionId: string | null = null;

  async connect(deckId: string): Promise<void> {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.disconnect();
    }

    this.deckId = deckId;
    this.sessionId = crypto.randomUUID();

    const wsUrl = `${API_BASE.replace('http', 'ws')}/ws/collaborate/${deckId}?session=${this.sessionId}`;
    
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('[Collaboration] Connected to room:', deckId);
        this.reconnectAttempts = 0;
        resolve();
      };

      this.ws.onerror = (error) => {
        console.error('[Collaboration] WebSocket error:', error);
        reject(error);
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as CollaborationEvent;
          this.handlers.forEach(handler => handler(data));
        } catch (e) {
          console.error('[Collaboration] Failed to parse message:', e);
        }
      };

      this.ws.onclose = () => {
        console.log('[Collaboration] Disconnected');
        this.attemptReconnect();
      };
    });
  }

  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts && this.deckId) {
      this.reconnectAttempts++;
      console.log(`[Collaboration] Reconnecting (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
      setTimeout(() => {
        if (this.deckId) {
          this.connect(this.deckId).catch(() => {});
        }
      }, this.reconnectDelay * this.reconnectAttempts);
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.deckId = null;
    this.sessionId = null;
  }

  send(event: CollaborationEvent) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(event));
    }
  }

  moveCursor(cardId: string, x: number, y: number, color: string) {
    this.send({
      type: 'cursor_move',
      payload: { userId: this.sessionId || '', cardId, x, y, color },
    });
  }

  updateCard(cardId: string, changes: Record<string, unknown>) {
    this.send({
      type: 'card_update',
      payload: { cardId, changes },
    });
  }

  addCard(cardId: string, index: number) {
    this.send({
      type: 'card_add',
      payload: { cardId, index },
    });
  }

  deleteCard(cardId: string) {
    this.send({
      type: 'card_delete',
      payload: { cardId },
    });
  }

  updateBlock(cardId: string, blockId: string, changes: Record<string, unknown>) {
    this.send({
      type: 'block_update',
      payload: { cardId, blockId, changes },
    });
  }

  requestSync() {
    this.send({ type: 'sync', payload: {} });
  }

  onEvent(handler: CollaborationHandler) {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

export const collaborationApi = {
  async listCollaborators(deckId: string): Promise<Collaborator[]> {
    const response = await fetch(`${API_BASE}/api/decks/${deckId}/collaborators`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<Collaborator[]>(response);
  },

  async inviteCollaborator(
    deckId: string,
    email: string,
    role: 'viewer' | 'editor' = 'editor'
  ): Promise<Collaborator> {
    const response = await fetch(`${API_BASE}/api/decks/${deckId}/collaborators`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ email, role }),
    });
    return handleResponse<Collaborator>(response);
  },

  async updateCollaborator(
    collaboratorId: string,
    role: 'viewer' | 'editor' | 'admin'
  ): Promise<Collaborator> {
    const response = await fetch(`${API_BASE}/api/collaborators/${collaboratorId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ role }),
    });
    return handleResponse<Collaborator>(response);
  },

  async removeCollaborator(collaboratorId: string): Promise<void> {
    const response = await fetch(`${API_BASE}/api/collaborators/${collaboratorId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    if (!response.ok) {
      throw new Error('Failed to remove collaborator');
    }
  },
};

export const collaboration = new CollaborationService();

export default collaboration;
