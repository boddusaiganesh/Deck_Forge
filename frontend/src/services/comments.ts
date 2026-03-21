// frontend/src/services/comments.ts
// Comments API service

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export interface Comment {
  id: string;
  deck_id: string;
  card_id?: string;
  user_id: string;
  parent_id?: string;
  content: string;
  resolved: boolean;
  created_at: string;
  updated_at?: string;
  user?: {
    id: string;
    name: string;
    email: string;
    avatar_url?: string;
  };
  replies?: Comment[];
}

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

export const commentsApi = {
  async create(deckId: string, data: {
    card_id?: string;
    content: string;
    parent_id?: string;
  }): Promise<Comment> {
    const response = await fetch(`${API_BASE}/api/comments`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ deck_id: deckId, ...data }),
    });
    return handleResponse<Comment>(response);
  },

  async list(deckId: string): Promise<Comment[]> {
    const response = await fetch(`${API_BASE}/api/decks/${deckId}/comments`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<Comment[]>(response);
  },

  async update(commentId: string, content: string): Promise<Comment> {
    const response = await fetch(`${API_BASE}/api/comments/${commentId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ content }),
    });
    return handleResponse<Comment>(response);
  },

  async delete(commentId: string): Promise<void> {
    const response = await fetch(`${API_BASE}/api/comments/${commentId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    if (!response.ok) {
      throw new Error('Failed to delete comment');
    }
  },

  async resolve(commentId: string): Promise<Comment> {
    const response = await fetch(`${API_BASE}/api/comments/${commentId}/resolve`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return handleResponse<Comment>(response);
  },

  async unresolve(commentId: string): Promise<Comment> {
    const response = await fetch(`${API_BASE}/api/comments/${commentId}/unresolve`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return handleResponse<Comment>(response);
  },
};

export default commentsApi;
