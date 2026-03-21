// frontend/src/services/api.ts
/**
 * DeckForge API Service
 * Comprehensive API client for all backend endpoints
 */

import type {
  Deck,
  Card,
  Block,
  OutlineItem,
  ThemeConfig,
  User,
  Template,
  GenerationProgress,
  ShareResponse,
  ImageSearchResult,
  Notification,
  SearchResults,
  DeckAnalytics,
} from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

// ─── AUTH HELPERS ────────────────────────────────────────────────────────────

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

// ─── AUTH API ───────────────────────────────────────────────────────────────

export const authApi = {
  async register(email: string, password: string, name: string) {
    const response = await fetch(`${API_BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name }),
    });
    const data = await handleResponse<{ access_token: string; user: User }>(response);
    localStorage.setItem('deckforge-auth', JSON.stringify({ state: { token: data.access_token, user: data.user } }));
    return data;
  },

  async login(email: string, password: string) {
    const response = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await handleResponse<{ access_token: string; user: User }>(response);
    localStorage.setItem('deckforge-auth', JSON.stringify({ state: { token: data.access_token, user: data.user } }));
    return data;
  },

  async me() {
    const response = await fetch(`${API_BASE}/api/auth/me`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<User>(response);
  },

  async refreshToken(refreshToken: string) {
    const response = await fetch(`${API_BASE}/api/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    return handleResponse<{ access_token: string }>(response);
  },

  async googleAuth(code: string, redirectUri: string) {
    const response = await fetch(`${API_BASE}/api/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, redirect_uri: redirectUri }),
    });
    return handleResponse<{ access_token: string; user: User }>(response);
  },

  logout() {
    localStorage.removeItem('deckforge-auth');
  },
};

// ─── DECKS API ────────────────────────────────────────────────────────────────

export const decksApi = {
  async list(): Promise<Deck[]> {
    const response = await fetch(`${API_BASE}/api/decks`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<Deck[]>(response);
  },

  async get(deckId: string): Promise<Deck> {
    const response = await fetch(`${API_BASE}/api/decks/${deckId}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<Deck>(response);
  },

  async create(data: { title?: string; description?: string; theme?: ThemeConfig }) {
    const response = await fetch(`${API_BASE}/api/decks`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse<Deck>(response);
  },

  async update(
    deckId: string, 
    data: { 
      title?: string; 
      description?: string; 
      theme?: ThemeConfig; 
      slides?: Card[];
      version?: number;
      is_public?: boolean;
    }
  ) {
    const response = await fetch(`${API_BASE}/api/decks/${deckId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse<Deck>(response);
  },

  async delete(deckId: string) {
    const response = await fetch(`${API_BASE}/api/decks/${deckId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    if (!response.ok) {
      throw new Error('Failed to delete deck');
    }
    return { success: true };
  },

  async duplicate(deckId: string) {
    const response = await fetch(`${API_BASE}/api/decks/${deckId}/duplicate`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return handleResponse<Deck>(response);
  },

  async restore(deckId: string) {
    const response = await fetch(`${API_BASE}/api/decks/${deckId}/restore`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return handleResponse<{ success: boolean }>(response);
  },
};

// ─── GENERATION API ──────────────────────────────────────────────────────────

export const generationApi = {
  async generateOutline(config: {
    topic: string;
    context?: string;
    num_cards: number;
    audience: string;
    style: string;
    tone: string;
    model?: string;
    language?: string;
  }): Promise<{ outline: OutlineItem[] }> {
    const response = await fetch(`${API_BASE}/api/generate/outline`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(config),
    });
    return handleResponse<{ outline: OutlineItem[] }>(response);
  },

  async generateCards(
    outline: OutlineItem[],
    theme: ThemeConfig,
    config: {
      topic: string;
      context?: string;
      num_cards?: number;
      audience: string;
      style: string;
      tone: string;
      model?: string;
      language?: string;
      include_images?: boolean;
      include_charts?: boolean;
      include_speaker_notes?: boolean;
    }
  ): Promise<Response> {
    const response = await fetch(`${API_BASE}/api/generate/cards`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ outline, theme, config }),
    });
    return response;
  },

  async generate(config: {
    topic: string;
    context?: string;
    num_cards?: number;
    audience: string;
    style: string;
    tone: string;
    model?: string;
    language?: string;
    include_images?: boolean;
    include_charts?: boolean;
    include_speaker_notes?: boolean;
    theme?: ThemeConfig;
  }): Promise<Deck> {
    const response = await fetch(`${API_BASE}/api/generate`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(config),
    });
    return handleResponse<Deck>(response);
  },
};

// ─── AI EDITING API ──────────────────────────────────────────────────────────

export const aiApi = {
  async editBlock(
    cardId: string,
    blockId: string,
    options: {
      instruction: string;
      currentContent?: string;
    }
  ) {
    const response = await fetch(`${API_BASE}/api/ai/edit-block`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ card_id: cardId, block_id: blockId, ...options }),
    });
    return handleResponse<{ content: string }>(response);
  },

  async editCard(
    cardId: string,
    options: {
      instruction: string;
      cardContent?: string;
    }
  ) {
    const response = await fetch(`${API_BASE}/api/ai/edit-card`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ card_id: cardId, ...options }),
    });
    return handleResponse<{ content: string }>(response);
  },

  async quickAction(
    action: 'rewrite' | 'shorten' | 'expand' | 'simplify' | 'formalize',
    content: string,
    language?: string
  ) {
    const response = await fetch(`${API_BASE}/api/ai/quick-action`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ action, content, language }),
    });
    return handleResponse<{ result: string }>(response);
  },

  async generateBlock(
    cardId: string,
    options: {
      blockType?: string;
      context?: string;
      prompt?: string;
    }
  ) {
    const response = await fetch(`${API_BASE}/api/ai/generate-block`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ card_id: cardId, ...options }),
    });
    return handleResponse<{ content: string }>(response);
  },
};

// ─── MEDIA API ───────────────────────────────────────────────────────────────

export const mediaApi = {
  async searchImages(
    query: string,
    count: number = 6,
    orientation: string = 'landscape'
  ): Promise<{ images: ImageSearchResult[] }> {
    const response = await fetch(
      `${API_BASE}/api/images/search?q=${encodeURIComponent(query)}&count=${count}&orientation=${orientation}`,
      { headers: getAuthHeaders() }
    );
    return handleResponse<{ images: ImageSearchResult[] }>(response);
  },

  async generateImage(
    prompt: string,
    size: string = '1024x1024',
    quality: string = 'standard'
  ) {
    const response = await fetch(`${API_BASE}/api/images/generate`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ prompt, size, quality }),
    });
    return handleResponse<{ url: string }>(response);
  },
};

// ─── EXPORT API ──────────────────────────────────────────────────────────────

export const exportApi = {
  async exportPPTX(deckId: string): Promise<Blob> {
    const response = await fetch(`${API_BASE}/api/export/pptx/${deckId}`, {
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Export failed');
    return response.blob();
  },

  async exportPDF(
    deckId: string,
    slides: Card[],
    theme: ThemeConfig
  ): Promise<Blob> {
    const response = await fetch(`${API_BASE}/api/export/pdf`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ deck_id: deckId, slides, theme }),
    });
    if (!response.ok) throw new Error('Export failed');
    return response.blob();
  },

  async exportHTML(
    deckId: string,
    slides: Card[],
    theme: ThemeConfig
  ): Promise<Blob> {
    const response = await fetch(`${API_BASE}/api/export/html`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ deck_id: deckId, slides, theme }),
    });
    if (!response.ok) throw new Error('Export failed');
    return response.blob();
  },
};

// ─── SHARING API ─────────────────────────────────────────────────────────────

export const sharingApi = {
  async createShare(
    deckId: string,
    config: {
      is_public?: boolean;
      password?: string;
      allow_duplication?: boolean;
      allow_comments?: boolean;
    } = {}
  ): Promise<ShareResponse> {
    const response = await fetch(`${API_BASE}/api/decks/${deckId}/share`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(config),
    });
    return handleResponse<ShareResponse>(response);
  },

  async getSharedDeck(shareId: string, password?: string): Promise<Deck> {
    const url = password 
      ? `${API_BASE}/api/view/${shareId}?password=${encodeURIComponent(password)}`
      : `${API_BASE}/api/view/${shareId}`;
    const response = await fetch(url);
    return handleResponse<Deck>(response);
  },
};

// ─── VERSIONS API ─────────────────────────────────────────────────────────────

export const versionsApi = {
  async list(deckId: string) {
    const response = await fetch(`${API_BASE}/api/versions/${deckId}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<any[]>(response);
  },

  async restore(deckId: string, versionId: string) {
    const response = await fetch(`${API_BASE}/api/versions/${deckId}/restore/${versionId}`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return handleResponse<{ success: boolean }>(response);
  },
};

// ─── TEMPLATES API ────────────────────────────────────────────────────────────

export const templatesApi = {
  async list(category?: string): Promise<Template[]> {
    const url = category 
      ? `${API_BASE}/api/templates?category=${category}`
      : `${API_BASE}/api/templates`;
    const response = await fetch(url, { headers: getAuthHeaders() });
    return handleResponse<Template[]>(response);
  },

  async use(templateId: string): Promise<Deck> {
    const response = await fetch(`${API_BASE}/api/templates/${templateId}/use`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return handleResponse<Deck>(response);
  },
};

// ─── SEARCH API ────────────────────────────────────────────────────────────────

export const searchApi = {
  async search(
    query: string,
    type: 'all' | 'decks' | 'templates' = 'all'
  ): Promise<SearchResults> {
    const response = await fetch(
      `${API_BASE}/api/search?q=${encodeURIComponent(query)}&type=${type}`,
      { headers: getAuthHeaders() }
    );
    return handleResponse<SearchResults>(response);
  },
};

// ─── ANALYTICS API ────────────────────────────────────────────────────────────

export const analyticsApi = {
  async trackView(shareId: string, sessionId: string) {
    const response = await fetch(`${API_BASE}/api/analytics/view`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ share_id: shareId, session_id: sessionId }),
    });
    return handleResponse<{ view_id: string }>(response);
  },

  async trackCardView(sessionId: string, cardId: string, durationMs: number) {
    const response = await fetch(`${API_BASE}/api/analytics/card-view`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId, card_id: cardId, duration_ms: durationMs }),
    });
    return handleResponse<{ success: boolean }>(response);
  },

  async getAnalytics(deckId: string, days: number = 30): Promise<DeckAnalytics> {
    const response = await fetch(`${API_BASE}/api/analytics/${deckId}?days=${days}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<DeckAnalytics>(response);
  },
};

// ─── NOTIFICATIONS API ────────────────────────────────────────────────────────

export const notificationsApi = {
  async list(): Promise<Notification[]> {
    const response = await fetch(`${API_BASE}/api/notifications`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<Notification[]>(response);
  },

  async markRead(notificationId: string) {
    const response = await fetch(`${API_BASE}/api/notifications/${notificationId}/read`, {
      method: 'PUT',
      headers: getAuthHeaders(),
    });
    return handleResponse<{ success: boolean }>(response);
  },
};

// ─── UNIFIED API OBJECT ────────────────────────────────────────────────────────

export const api = {
  auth: authApi,
  decks: decksApi,
  generate: generationApi,
  ai: aiApi,
  media: mediaApi,
  export: exportApi,
  sharing: sharingApi,
  versions: versionsApi,
  templates: templatesApi,
  search: searchApi,
  analytics: analyticsApi,
  notifications: notificationsApi,
  
  // Convenience methods
  async getDecks() {
    return decksApi.list();
  },
  
  async getDeck(deckId: string) {
    return decksApi.get(deckId);
  },
  
  async createDeck(data?: { title?: string }) {
    return decksApi.create(data || {});
  },
  
  async updateDeck(
    deckId: string, 
    data: { title?: string; theme?: ThemeConfig; slides?: Card[]; version?: number }
  ) {
    return decksApi.update(deckId, data);
  },
  
  async deleteDeck(deckId: string) {
    return decksApi.delete(deckId);
  },
  
  async generateOutline(config: Parameters<typeof generationApi.generateOutline>[0]) {
    return generationApi.generateOutline(config);
  },
  
  async generateCards(
    outline: OutlineItem[],
    theme: ThemeConfig,
    config: Parameters<typeof generationApi.generateCards>[2]
  ) {
    return generationApi.generateCards(outline, theme, config);
  },
  
  async searchImages(query: string, count?: number) {
    return mediaApi.searchImages(query, count);
  },
  
  async generateImage(prompt: string, size?: string) {
    return mediaApi.generateImage(prompt, size);
  },
};

export default api;
