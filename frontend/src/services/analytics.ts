// frontend/src/services/analytics.ts
// Enhanced analytics tracking service

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export interface DeckAnalytics {
  deck_id: string;
  total_views: number;
  unique_viewers: number;
  total_time_spent: number;
  average_time_per_view: number;
  daily_views: Array<{ date: string; views: number; unique: number }>;
  referrers: Array<{ source: string; count: number; percentage: number }>;
  geo_data: Array<{ country: string; views: number; percentage: number }>;
  top_cards: Array<{ card_id: string; title: string; views: number; avg_duration: number }>;
  funnel: {
    started: number;
    completed_first_card: number;
    completed_half: number;
    completed_all: number;
    export_clicked: number;
  };
  engagement_trends: Array<{ date: string; avg_time: number; cards_viewed: number }>;
}

export interface ViewSession {
  session_id: string;
  start_time: number;
  last_activity: number;
  cards_viewed: string[];
  total_duration: number;
}

let currentSession: ViewSession | null = null;
let cardStartTime: number = 0;
let currentCardId: string | null = null;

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
    throw new Error(error.detail || 'Request failed');
  }
  return response.json();
}

export const analyticsService = {
  async startSession(shareId: string): Promise<string> {
    currentSession = {
      session_id: crypto.randomUUID(),
      start_time: Date.now(),
      last_activity: Date.now(),
      cards_viewed: [],
      total_duration: 0,
    };

    try {
      const response = await fetch(`${API_BASE}/api/analytics/view`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          share_id: shareId,
          session_id: currentSession.session_id,
          referrer: document.referrer,
          user_agent: navigator.userAgent,
        }),
      });
      const data = await handleResponse<{ view_id: string }>(response);
      return data.view_id;
    } catch (e) {
      console.error('[Analytics] Failed to start session:', e);
      return currentSession.session_id;
    }
  },

  async trackCardView(cardId: string): Promise<void> {
    if (currentCardId) {
      await this.endCardView();
    }

    currentCardId = cardId;
    cardStartTime = Date.now();

    if (currentSession && !currentSession.cards_viewed.includes(cardId)) {
      currentSession.cards_viewed.push(cardId);
    }
  },

  async endCardView(): Promise<void> {
    if (!currentCardId || !currentSession || !cardStartTime) return;

    const durationMs = Date.now() - cardStartTime;

    try {
      await fetch(`${API_BASE}/api/analytics/card-view`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: currentSession.session_id,
          card_id: currentCardId,
          duration_ms: durationMs,
        }),
      });
    } catch (e) {
      console.error('[Analytics] Failed to track card view:', e);
    }

    currentCardId = null;
    cardStartTime = 0;
  },

  async endSession(): Promise<void> {
    if (currentCardId) {
      await this.endCardView();
    }

    if (!currentSession) return;

    currentSession.last_activity = Date.now();
    currentSession.total_duration = currentSession.last_activity - currentSession.start_time;

    try {
      await fetch(`${API_BASE}/api/analytics/session-end`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: currentSession.session_id,
          total_duration: currentSession.total_duration,
          cards_viewed: currentSession.cards_viewed,
        }),
      });
    } catch (e) {
      console.error('[Analytics] Failed to end session:', e);
    }

    currentSession = null;
  },

  async getDeckAnalytics(deckId: string, days: number = 30): Promise<DeckAnalytics> {
    const response = await fetch(`${API_BASE}/api/decks/${deckId}/analytics?days=${days}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<DeckAnalytics>(response);
  },

  async trackEvent(
    event: string,
    properties?: Record<string, unknown>
  ): Promise<void> {
    if (currentSession) {
      currentSession.last_activity = Date.now();
    }

    try {
      await fetch(`${API_BASE}/api/analytics/event`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: currentSession?.session_id,
          event,
          properties,
          timestamp: new Date().toISOString(),
        }),
      });
    } catch (e) {
      console.error('[Analytics] Failed to track event:', e);
    }
  },

  async trackExport(
    deckId: string,
    format: 'pptx' | 'pdf' | 'html' | 'images'
  ): Promise<void> {
    await this.trackEvent('export', { deck_id: deckId, format });
  },

  async trackShare(
    deckId: string,
    method: 'link' | 'email' | 'embed'
  ): Promise<void> {
    await this.trackEvent('share', { deck_id: deckId, method });
  },

  async trackGeneration(
    mode: 'template' | 'code' | 'hybrid',
    slideCount: number,
    durationMs: number
  ): Promise<void> {
    await this.trackEvent('generation', { mode, slide_count: slideCount, duration_ms: durationMs });
  },
};

if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    analyticsService.endSession();
  });
}

export default analyticsService;
