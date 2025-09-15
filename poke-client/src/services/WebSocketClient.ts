import type {
  WebSocketMessage,
  OutgoingEvents,
  IncomingEvents,
  ConnectionState,
  EventHandlers,
  EventHandler
} from '../types/websocket';

interface WebSocketClientConfig {
  url: string;
  reconnectAttempts?: number;
  reconnectDelay?: number;
  pingInterval?: number;
  connectionTimeout?: number;
}

export class WebSocketClient {
  private ws: WebSocket | null = null;
  private config: Required<WebSocketClientConfig>;
  private eventHandlers: Map<keyof IncomingEvents, Set<EventHandler<any>>> = new Map();
  private connectionState: ConnectionState = 'disconnected';
  private reconnectCount = 0;
  private pingTimer: number | null = null;
  private connectionTimer: number | null = null;
  private reconnectTimer: number | null = null;

  constructor(config: WebSocketClientConfig) {
    this.config = {
      reconnectAttempts: 5,
      reconnectDelay: 3000,
      pingInterval: 30000,
      connectionTimeout: 10000,
      ...config
    };
  }

  // 接続開始
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.connectionState === 'connected' || this.connectionState === 'connecting') {
        resolve();
        return;
      }

      this.setConnectionState('connecting');
      this.clearTimers();

      try {
        this.ws = new WebSocket(this.config.url);
        this.setupEventListeners(resolve, reject);
        this.startConnectionTimeout();
      } catch (error) {
        this.setConnectionState('error');
        reject(error);
      }
    });
  }

  // 接続切断
  disconnect(): void {
    this.clearTimers();
    this.reconnectCount = 0;
    
    if (this.ws) {
      this.ws.close(1000, 'Client disconnect');
      this.ws = null;
    }
    
    this.setConnectionState('disconnected');
  }

  // メッセージ送信（型安全）
  send<K extends keyof OutgoingEvents>(
    type: K,
    data?: OutgoingEvents[K]
  ): boolean {
    if (!this.isConnected()) {
      console.warn(`WebSocket not connected. Cannot send message: ${type}`);
      return false;
    }

    try {
      const message: WebSocketMessage = {
        type,
        ...(data !== undefined && { data })
      };
      
      this.ws!.send(JSON.stringify(message));
      return true;
    } catch (error) {
      console.error('Failed to send message:', error);
      return false;
    }
  }

  // イベントリスナー登録
  on<K extends keyof IncomingEvents>(
    event: K,
    handler: EventHandler<K>
  ): () => void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    
    this.eventHandlers.get(event)!.add(handler);
    
    // クリーンアップ関数を返す
    return () => {
      const handlers = this.eventHandlers.get(event);
      if (handlers) {
        handlers.delete(handler);
        if (handlers.size === 0) {
          this.eventHandlers.delete(event);
        }
      }
    };
  }

  // 複数イベントリスナー登録
  onMultiple(handlers: EventHandlers): () => void {
    const cleanupFunctions: (() => void)[] = [];
    
    Object.entries(handlers).forEach(([event, handler]) => {
      if (handler) {
        const cleanup = this.on(event as keyof IncomingEvents, handler);
        cleanupFunctions.push(cleanup);
      }
    });
    
    return () => {
      cleanupFunctions.forEach(cleanup => cleanup());
    };
  }

  // 接続状態取得
  getConnectionState(): ConnectionState {
    return this.connectionState;
  }

  // 接続確認
  isConnected(): boolean {
    return this.connectionState === 'connected' && this.ws?.readyState === WebSocket.OPEN;
  }

  // Ping送信
  ping(): void {
    if (this.isConnected()) {
      this.send('ping');
    }
  }

  // プライベートメソッド
  private setupEventListeners(resolve: () => void, reject: (error: any) => void): void {
    if (!this.ws) return;

    this.ws.onopen = () => {
      this.clearTimers();
      this.setConnectionState('connected');
      this.reconnectCount = 0;
      this.startPingInterval();
      resolve();
    };

    this.ws.onclose = (event) => {
      this.clearTimers();
      
      if (event.code === 1000) {
        // 正常終了
        this.setConnectionState('disconnected');
      } else {
        // 異常終了 - 再接続を試行
        this.setConnectionState('error');
        this.attemptReconnect();
      }
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      this.setConnectionState('error');
      
      if (this.connectionState === 'connecting') {
        reject(error);
      }
    };

    this.ws.onmessage = (event) => {
      this.handleMessage(event.data);
    };
  }

  private handleMessage(rawData: string): void {
    try {
      const message: WebSocketMessage = JSON.parse(rawData);
      
      if (!message.type) {
        console.warn('Received message without type:', message);
        return;
      }

      this.emitEvent(message.type as keyof IncomingEvents, message.data);
    } catch (error) {
      console.error('Failed to parse WebSocket message:', error, rawData);
    }
  }

  private emitEvent<K extends keyof IncomingEvents>(
    event: K,
    data: IncomingEvents[K]
  ): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(data);
        } catch (error) {
          console.error(`Error in event handler for ${event}:`, error);
        }
      });
    }
  }

  private setConnectionState(state: ConnectionState): void {
    if (this.connectionState !== state) {
      const previousState = this.connectionState;
      this.connectionState = state;
      
      // 接続状態変更のログ出力
      console.log(`Connection state changed from ${previousState} to ${state}`);
    }
  }

  private attemptReconnect(): void {
    if (this.reconnectCount >= this.config.reconnectAttempts) {
      console.error('Max reconnection attempts reached');
      return;
    }

    this.reconnectCount++;
    const delay = this.config.reconnectDelay * Math.pow(1.5, this.reconnectCount - 1);
    
    console.log(`Attempting reconnect ${this.reconnectCount}/${this.config.reconnectAttempts} in ${delay}ms`);
    
    this.reconnectTimer = window.setTimeout(() => {
      this.connect().catch(error => {
        console.error('Reconnection failed:', error);
      });
    }, delay);
  }

  private startPingInterval(): void {
    this.pingTimer = window.setInterval(() => {
      this.ping();
    }, this.config.pingInterval);
  }

  private startConnectionTimeout(): void {
    this.connectionTimer = window.setTimeout(() => {
      if (this.connectionState === 'connecting') {
        this.ws?.close();
        this.setConnectionState('error');
      }
    }, this.config.connectionTimeout);
  }

  private clearTimers(): void {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
    
    if (this.connectionTimer) {
      clearTimeout(this.connectionTimer);
      this.connectionTimer = null;
    }
    
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }
}