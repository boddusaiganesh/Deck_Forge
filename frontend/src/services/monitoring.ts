// frontend/src/services/monitoring.ts
// Monitoring service for Sentry and PostHog analytics

interface SentryConfig {
  dsn?: string;
  environment?: string;
  release?: string;
}

interface PostHogConfig {
  apiKey?: string;
  host?: string;
}

let sentryInitialized = false;
let posthogInitialized = false;

export const monitoring = {
  init(config: { sentry?: SentryConfig; posthog?: PostHogConfig } = {}) {
    if (config.sentry?.dsn) {
      this.initSentry(config.sentry);
    }
    if (config.posthog?.apiKey) {
      this.initPostHog(config.posthog);
    }
  },

  initSentry(config: SentryConfig) {
    if (sentryInitialized) return;
    
    console.log('[Monitoring] Sentry initialization skipped - SDK not installed');
    sentryInitialized = true;
  },

  initPostHog(config: PostHogConfig) {
    if (posthogInitialized) return;
    
    console.log('[Monitoring] PostHog initialization skipped - SDK not installed');
    posthogInitialized = true;
  },

  captureException(error: Error, context?: Record<string, unknown>) {
    if (sentryInitialized) {
      console.log('[Monitoring] Capturing exception:', error.message, context);
    }
    console.error('[Error]', error.message, context);
  },

  captureMessage(message: string, level: 'debug' | 'info' | 'warning' | 'error' = 'info') {
    if (sentryInitialized) {
      console.log(`[Monitoring] Capturing ${level} message:`, message);
    }
  },

  setUser(user: { id: string; email?: string; name?: string }) {
    if (sentryInitialized) {
      console.log('[Monitoring] Setting user:', user.id);
    }
    if (posthogInitialized) {
      console.log('[Monitoring] PostHog identify:', user.id);
    }
  },

  trackEvent(eventName: string, properties?: Record<string, unknown>) {
    if (posthogInitialized) {
      console.log('[Monitoring] Tracking event:', eventName, properties);
    }
  },

  trackPageView(path: string, properties?: Record<string, unknown>) {
    if (posthogInitialized) {
      console.log('[Monitoring] Tracking page view:', path, properties);
    }
  },

  trackGeneration(durationMs: number, slideCount: number, mode: string) {
    this.trackEvent('generation_complete', {
      duration_ms: durationMs,
      slide_count: slideCount,
      mode,
    });
  },

  trackExport(format: string, slideCount: number) {
    this.trackEvent('export_complete', {
      format,
      slide_count: slideCount,
    });
  },

  trackShare(deckId: string, method: 'link' | 'email' | 'embed') {
    this.trackEvent('deck_shared', {
      deck_id: deckId,
      method,
    });
  },

  trackCollaboration(userId: string, action: 'join' | 'leave' | 'edit') {
    this.trackEvent('collaboration_action', {
      user_id: userId,
      action,
    });
  },
};

export default monitoring;
