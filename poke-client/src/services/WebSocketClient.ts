import type {
  ClientMessage,
  ServerMessage,
  EventHandlers,
  MessageHandler,
  WebSocketConnectionState,
} from '../types/websocket';

export interface WebSocketClientOptions {
  url: string;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
  pingInterval?: number;
  connectionTimeout?: number;
}

export class WebSocketClient {
  private ws: WebSocket | null = null;
  private url: string;
  private reconnectInterval: number;
  private maxReconnectAttempts: number;
  private pingInterval: number;
  private connectionTimeout: number;
  
  private reconnectAttempts = 0;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private pingTimer: NodeJS.Timeout | null = null;
  private connectionTimer: NodeJS.Timeout | null = null;
  
  private eventHandlers: Map<string, Set<MessageHandler<any>>> = new Map();
  private connectionStateListeners: Set<(state: WebSocketConnectionState) => void> = new Set();
  
  private connectionState: WebSocketConnectionState = {
    status: 'disconnected',
    clientId: null,
    error: null,
    lastPing: null,
    latency: null,
  };

  constructor(options: WebSocketClientOptions) {
    this.url = options.url;
    this.reconnectInterval = options.reconnectInterval || 3000;
    this.maxReconnectAttempts = options.maxReconnectAttempts || 5;
    this.pingInterval = options.pingInterval || 30000;
    this.connectionTimeout = options.connectionTimeout || 10000;
  }

  // === 接続管理 ===
  
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        resolve();
        return;
      }

      this.updateConnectionState({ status: 'connecting' });
      
      try {
        this.ws = new WebSocket(this.url);
        
        // 接続タイムアウト
        this.connectionTimer = setTimeout(() => {
          if (this.ws?.readyState !== WebSocket.OPEN) {
            this.ws?.close();
            this.updateConnectionState({ 
              status: 'error', 
              error: 'Connection timeout' 
            });
            reject(new Error('Connection timeout'));
          }
        }, this.connectionTimeout);

        this.ws.onopen = () => {
          this.clearConnectionTimer();
          this.updateConnectionState({ status: 'connected', error: null });
          this.reconnectAttempts = 0;
          this.startPing();
          resolve();
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(event.data);
        };

        this.ws.onclose = (event) => {
          this.clearTimers();
          this.updateConnectionState({ status: 'disconnected' });
          
          if (!event.wasClean && this.reconnectAttempts < this.maxReconnectAttempts) {
            this.scheduleReconnect();
          }
        };

        this.ws.onerror = (error) => {
          this.clearConnectionTimer();
          this.updateConnectionState({ 
            status: 'error', 
            error: 'WebSocket error occurred' 
          });
          reject(new Error('WebSocket connection failed'));
        };
        
      } catch (error) {
        this.updateConnectionState({ 
          status: 'error', 
          error: error instanceof Error ? error.message : 'Unknown error' 
        });
        reject(error);
      }
    });
  }

  disconnect(): void {
    this.clearTimers();
    this.reconnectAttempts = this.maxReconnectAttempts; // 再接続を停止
    
    if (this.ws) {
      this.ws.close(1000, 'Client disconnect');
      this.ws = null;
    }
    
    this.updateConnectionState({ 
      status: 'disconnected', 
      clientId: null,
      error: null 
    });
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer) return;
    
    this.reconnectAttempts++;
    const delay = Math.min(
      this.reconnectInterval * Math.pow(2, this.reconnectAttempts - 1),
      30000
    );

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect().catch(() => {
        // エラーは onclose で処理される
      });
    }, delay);
  }

  // === メッセージ処理 ===
  
  private handleMessage(data: string): void {
    try {
      const message: ServerMessage = JSON.parse(data);
      
      // 特別な処理
      switch (message.type) {
        case 'welcome':
          this.updateConnectionState({ clientId: message.clientId });
          break;
        case 'pong':
          this.handlePong(message.timestamp);
          break;
      }
      
      // イベントハンドラーを呼び出し
      this.emitEvent(message.type, message);
      
    } catch (error) {
      console.error('Failed to parse WebSocket message:', error);
    }
  }

  private handlePong(serverTimestamp: number): void {
    if (this.connectionState.lastPing) {
      const latency = Date.now() - this.connectionState.lastPing;
      this.updateConnectionState({ latency });
    }
  }

  // === メッセージ送信 ===
  
  send(message: ClientMessage): boolean {
    if (this.ws?.readyState !== WebSocket.OPEN) {
      console.warn('WebSocket is not connected');
      return false;
    }

    try {
      this.ws.send(JSON.stringify(message));
      return true;
    } catch (error) {
      console.error('Failed to send message:', error);
      return false;
    }
  }

  // 便利メソッド
  ping(): boolean {
    const timestamp = Date.now();
    this.updateConnectionState({ lastPing: timestamp });
    return this.send({ type: 'ping' });
  }

  createRoom(roomId: string, roomName?: string, maxMembers?: number): boolean {
    return this.send({
      type: 'create_room',
      roomId,
      roomName,
      maxMembers,
    });
  }

  joinRoom(roomId: string): boolean {
    return this.send({
      type: 'join_room',
      roomId,
    });
  }

  leaveRoom(): boolean {
    return this.send({ type: 'leave_room' });
  }

  sendRoomMessage(message: string): boolean {
    return this.send({
      type: 'room_message',
      message,
    });
  }

  broadcast(message: string, data?: any): boolean {
    return this.send({
      type: 'broadcast',
      payload: { message, data },
    });
  }

  // === イベントリスナー管理 ===
  
  on<T extends keyof EventHandlers>(
    event: T, 
    handler: EventHandlers[T]
  ): () => void {
    if (!handler) return () => {};
    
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

  onMultiple(handlers: Partial<EventHandlers>): () => void {
    const cleanups: Array<() => void> = [];
    
    Object.entries(handlers).forEach(([event, handler]) => {
      if (handler) {
        cleanups.push(this.on(event as keyof EventHandlers, handler));
      }
    });
    
    return () => {
      cleanups.forEach(cleanup => cleanup());
    };
  }

  off<T extends keyof EventHandlers>(event: T, handler?: EventHandlers[T]): void {
    const handlers = this.eventHandlers.get(event);
    if (!handlers) return;
    
    if (handler) {
      handlers.delete(handler);
      if (handlers.size === 0) {
        this.eventHandlers.delete(event);
      }
    } else {
      this.eventHandlers.delete(event);
    }
  }

  private emitEvent(event: string, message: ServerMessage): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(message);
        } catch (error) {
          console.error(`Error in event handler for ${event}:`, error);
        }
      });
    }
  }

  // === 接続状態管理 ===
  
  onConnectionStateChange(listener: (state: WebSocketConnectionState) => void): () => void {
    this.connectionStateListeners.add(listener);
    
    // 現在の状態を即座に通知
    listener(this.connectionState);
    
    return () => {
      this.connectionStateListeners.delete(listener);
    };
  }

  private updateConnectionState(updates: Partial<WebSocketConnectionState>): void {
    this.connectionState = { ...this.connectionState, ...updates };
    
    this.connectionStateListeners.forEach(listener => {
      try {
        listener(this.connectionState);
      } catch (error) {
        console.error('Error in connection state listener:', error);
      }
    });
  }

  getConnectionState(): WebSocketConnectionState {
    return { ...this.connectionState };
  }

  // === プライベートメソッド ===
  
  private startPing(): void {
    this.pingTimer = setInterval(() => {
      this.ping();
    }, this.pingInterval);
  }

  private clearTimers(): void {
    this.clearConnectionTimer();
    
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  private clearConnectionTimer(): void {
    if (this.connectionTimer) {
      clearTimeout(this.connectionTimer);
      this.connectionTimer = null;
    }
  }

  // === デバッグ用 ===
  
  getDebugInfo(): object {
    return {
      url: this.url,
      readyState: this.ws?.readyState,
      reconnectAttempts: this.reconnectAttempts,
      connectionState: this.connectionState,
      activeHandlers: Object.fromEntries(
        Array.from(this.eventHandlers.entries()).map(([key, handlers]) => [
          key, 
          handlers.size
        ])
      ),
    };
  }
}