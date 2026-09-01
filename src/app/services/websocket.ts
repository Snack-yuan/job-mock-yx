import { getToken } from './api';
import { toast } from 'sonner';

type WebSocketMessageType = 
  | 'NEW_MESSAGE'
  | 'MESSAGE_READ'
  | 'FRIEND_REQUEST_NOTIFICATION'
  | 'FRIEND_RESPONSE_RESULT'
  | 'PING'
  | 'PONG'
  | 'ERROR';

interface WebSocketMessage {
  type: WebSocketMessageType;
  data: any;
}

type MessageHandler = (data: any) => void;

class WebSocketManager {
  private ws: WebSocket | null = null;
  private reconnectTimer: number | null = null;
  private heartbeatTimer: number | null = null;
  private messageHandlers: Map<string, MessageHandler> = new Map();
  private connected: boolean = false;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 10;
  private reconnectInterval: number = 5000; // 5 seconds

  get isConnected(): boolean {
    return this.connected && this.ws?.readyState === WebSocket.OPEN;
  }

  connect(): void {
    const token = getToken();
    if (!token) {
      console.warn('No token available, cannot connect WebSocket');
      return;
    }

    // Use direct connection to backend since Vite doesn't proxy ws well
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = import.meta.env.VITE_WS_HOST || 'localhost:3001';
    const url = `${protocol}//${host}/ws?token=${token}`;

    try {
      this.ws = new WebSocket(url);

      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.connected = true;
        this.reconnectAttempts = 0;
        this.startHeartbeat();
      };

      this.ws.onmessage = (event) => {
        try {
          const msg: WebSocketMessage = JSON.parse(event.data);
          this.handleMessage(msg);
        } catch (e) {
          console.error('Failed to parse WebSocket message', e);
        }
      };

      this.ws.onclose = () => {
        console.log('WebSocket disconnected');
        this.connected = false;
        this.stopHeartbeat();
        this.scheduleReconnect();
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error', error);
        this.ws?.close();
      };
    } catch (e) {
      console.error('Failed to create WebSocket connection', e);
      this.scheduleReconnect();
    }
  }

  disconnect(): void {
    this.stopHeartbeat();
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.connected = false;
  }

  send(type: string, data: any): void {
    if (!this.isConnected) {
      console.warn('WebSocket not connected, message not sent:', type);
      // Queue or discard? For now, discard
      return;
    }
    try {
      this.ws!.send(JSON.stringify({ type, ...data }));
    } catch (e) {
      console.error('Failed to send WebSocket message', e);
    }
  }

  on(type: string, handler: MessageHandler): void {
    this.messageHandlers.set(type, handler);
  }

  off(type: string): void {
    this.messageHandlers.delete(type);
  }

  private handleMessage(msg: WebSocketMessage): void {
    const handler = this.messageHandlers.get(msg.type);
    if (handler) {
      handler(msg.data);
    }

    // Handle built-in types
    switch (msg.type) {
      case 'PING':
        this.send('PONG', {});
        break;
      case 'PONG':
        // Heartbeat response, do nothing
        break;
      case 'ERROR':
        toast.error(msg.data.message || 'WebSocket error');
        break;
    }
  }

  private startHeartbeat(): void {
    this.stopHeartbeat();
    this.heartbeatTimer = window.setInterval(() => {
      this.send('PING', {});
    }, 30000); // 30 seconds heartbeat
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnect attempts reached, stopping reconnection');
      return;
    }
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }
    this.reconnectAttempts++;
    this.reconnectTimer = window.setTimeout(() => {
      console.log(`Reconnecting... (attempt ${this.reconnectAttempts})`);
      this.connect();
    }, this.reconnectInterval);
  }
}

// Singleton instance
export const wsManager = new WebSocketManager();
