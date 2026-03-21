// frontend/src/services/notifications.ts
// Enhanced notifications API service

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export interface Notification {
  id: string;
  user_id: string;
  type: 'comment' | 'invite' | 'export_ready' | 'billing' | 'mention' | 'share';
  title: string;
  message: string;
  read: boolean;
  link?: string;
  created_at: string;
  metadata?: Record<string, unknown>;
}

export interface NotificationListResponse {
  notifications: Notification[];
  unread_count: number;
  total: number;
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

export const notificationsService = {
  async list(params?: { limit?: number; offset?: number; unread_only?: boolean }): Promise<NotificationListResponse> {
    const searchParams = new URLSearchParams();
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.offset) searchParams.set('offset', String(params.offset));
    if (params?.unread_only) searchParams.set('unread_only', 'true');

    const response = await fetch(`${API_BASE}/api/notifications?${searchParams}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<NotificationListResponse>(response);
  },

  async getUnreadCount(): Promise<number> {
    const response = await fetch(`${API_BASE}/api/notifications/unread-count`, {
      headers: getAuthHeaders(),
    });
    const data = await handleResponse<{ unread_count: number }>(response);
    return data.unread_count;
  },

  async markAsRead(notificationId: string): Promise<void> {
    const response = await fetch(`${API_BASE}/api/notifications/${notificationId}/read`, {
      method: 'PUT',
      headers: getAuthHeaders(),
    });
    if (!response.ok) {
      throw new Error('Failed to mark notification as read');
    }
  },

  async markAllAsRead(): Promise<void> {
    const response = await fetch(`${API_BASE}/api/notifications/read-all`, {
      method: 'PUT',
      headers: getAuthHeaders(),
    });
    if (!response.ok) {
      throw new Error('Failed to mark all notifications as read');
    }
  },

  async delete(notificationId: string): Promise<void> {
    const response = await fetch(`${API_BASE}/api/notifications/${notificationId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    if (!response.ok) {
      throw new Error('Failed to delete notification');
    }
  },

  async markAllAsReadForDeck(deckId: string): Promise<void> {
    const response = await fetch(`${API_BASE}/api/notifications/read-all?deck_id=${deckId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
    });
    if (!response.ok) {
      throw new Error('Failed to mark notifications as read');
    }
  },
};

let pollInterval: ReturnType<typeof setInterval> | null = null;
let notificationListeners: Array<(notifications: Notification[]) => void> = [];

export const notificationManager = {
  startPolling(intervalMs: number = 30000) {
    if (pollInterval) return;
    
    pollInterval = setInterval(async () => {
      try {
        const { notifications } = await notificationsService.list({ unread_only: true });
        notificationListeners.forEach(listener => listener(notifications));
      } catch (e) {
        console.error('[Notifications] Polling error:', e);
      }
    }, intervalMs);
  },

  stopPolling() {
    if (pollInterval) {
      clearInterval(pollInterval);
      pollInterval = null;
    }
  },

  subscribe(listener: (notifications: Notification[]) => void) {
    notificationListeners.push(listener);
    return () => {
      notificationListeners = notificationListeners.filter(l => l !== listener);
    };
  },
};

export default notificationsService;
