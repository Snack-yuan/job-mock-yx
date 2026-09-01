import { trackingApi } from './api';
import { getStoredUser } from './api';

export interface TrackEvent {
  eventType: string;
  targetType?: string;
  targetId?: string;
  pageName?: string;
  extraData?: string;
  durationSeconds?: number;
  sessionId: string;
}

class Tracker {
  private events: TrackEvent[] = [];
  private batchTimer: number | null = null;
  public readonly sessionId: string;
  private pageEnterTime: number = 0;
  private currentPage: string = '';
  private readonly batchSize: number = 10;
  private readonly batchInterval: number = 30000; // 30 seconds
  private readonly cachedKey: string = 'tracking_offline_events';

  constructor() {
    this.sessionId = crypto.randomUUID();
    // Flush on page leave
    window.addEventListener('beforeunload', () => this.flush());
  }

  /**
   * Track page view with duration
   */
  trackPageView(pageName: string): void {
    // Record previous page duration
    if (this.currentPage && this.pageEnterTime > 0) {
      this.addEvent({
        eventType: 'page_view',
        pageName: this.currentPage,
        durationSeconds: Math.floor((Date.now() - this.pageEnterTime) / 1000),
      });
    }
    this.currentPage = pageName;
    this.pageEnterTime = Date.now();
  }

  /**
   * Track post click
   */
  trackPostClick(postId: string, postType: string, position: string): void {
    this.addEvent({
      eventType: 'post_click',
      targetType: 'post',
      targetId: postId,
      extraData: JSON.stringify({ postType, position }),
    });
  }

  /**
   * Track tag click
   */
  trackTagClick(tag: string): void {
    this.addEvent({
      eventType: 'tag_click',
      extraData: JSON.stringify({ tag }),
    });
  }

  /**
   * Track like/collect action
   */
  trackAction(action: 'like' | 'collect', targetType: string, targetId: string): void {
    this.addEvent({
      eventType: action,
      targetType,
      targetId: targetId,
    });
  }

  /**
   * Track search
   */
  trackSearch(keyword: string): void {
    this.addEvent({
      eventType: 'search',
      extraData: JSON.stringify({ keyword }),
    });
  }

  private addEvent(event: Omit<TrackEvent, 'sessionId'>): void {
    this.events.push({
      ...event,
      sessionId: this.sessionId,
    });

    // Flush when batch size reached
    if (this.events.length >= this.batchSize) {
      this.flush();
    } else if (!this.batchTimer) {
      // Schedule flush after interval
      this.batchTimer = window.setTimeout(() => this.flush(), this.batchInterval);
    }
  }

  /**
   * Flush all pending events to server
   */
  async flush(): Promise<void> {
    if (this.events.length === 0) return;

    const user = getStoredUser();
    if (!user) {
      // Not logged in, cache to localStorage
      this.cacheOfflineEvents();
      return;
    }

    const eventsToSend = [...this.events];
    this.events = [];

    if (this.batchTimer) {
      clearTimeout(this.batchTimer);
      this.batchTimer = null;
    }

    try {
      await trackingApi.batchReportEvents(eventsToSend);
    } catch {
      // Failed to send, cache offline
      const cached = this.getOfflineEvents();
      cached.push(...eventsToSend);
      // Keep up to 200 events
      if (cached.length > 200) {
        cached.splice(0, cached.length - 200);
      }
      localStorage.setItem(this.cachedKey, JSON.stringify(cached));
    }
  }

  /**
   * Restore and send cached offline events on app start
   */
  async restoreOffline(): Promise<void> {
    const user = getStoredUser();
    if (!user) return;

    const cached = this.getOfflineEvents();
    if (cached.length === 0) return;

    try {
      await trackingApi.batchReportEvents(cached);
      localStorage.removeItem(this.cachedKey);
    } catch {
      // Keep cached if still fails
    }
  }

  private cacheOfflineEvents(): void {
    const cached = this.getOfflineEvents();
    cached.push(...this.events);
    if (cached.length > 200) {
      cached.splice(0, cached.length - 200);
    }
    localStorage.setItem(this.cachedKey, JSON.stringify(cached));
    this.events = [];
  }

  private getOfflineEvents(): TrackEvent[] {
    try {
      const raw = localStorage.getItem(this.cachedKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }
}

export const tracker = new Tracker();
