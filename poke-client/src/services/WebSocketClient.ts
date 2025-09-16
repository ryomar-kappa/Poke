// WebSocketクライアント（基本機能のみ）

import type {
  ClientMessage,
  ServerMessage,
  EventHandlers,
} from '../types/websocket';
import type { PlayZone } from '@poke/shared';

export class WebSocketClient {
  private ws: WebSocket | null = null;
  private url: string;
  private handlers: EventHandlers = {};
  private reconnectTimeout: number | null = null;
  private pingInterval: number | null = null;
  
  constructor(url: string) {
    this.url = url;
  }

  async connect(handlers: EventHandlers = {}): Promise<void> {
    this.handlers = handlers;

    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const message: ServerMessage = JSON.parse(event.data);
            console.log('WebSocket event received:', message);
            this.handleMessage(message);
          } catch {
            // Failed to parse WebSocket message
          }
        };

        this.ws.onerror = () => {
          reject(new Error('WebSocket connection failed'));
        };

        this.ws.onclose = () => {
          this.cleanup();
        };

      } catch (error) {
        reject(error);
      }
    });
  }

  private handleMessage(message: ServerMessage): void {
    switch (message.type) {
      case 'welcome':
        this.handlers.welcome?.(message);
        break;
      case 'pong':
        this.handlers.pong?.(message);
        break;
      case 'room_created':
        this.handlers.room_created?.(message);
        break;
      case 'room_joined':
        this.handlers.room_joined?.(message);
        break;
      case 'rooms_update':
        this.handlers.rooms_update?.(message);
        break;
      case 'game_started':
        this.handlers.game_started?.(message);
        break;
      case 'game_ended':
        this.handlers.game_ended?.(message);
        break;
      case 'game_state_updated':
        this.handlers.game_state_updated?.(message);
        break;
      case 'error':
        this.handlers.error?.(message);
        break;
      default:
        // Unknown message type
    }
  }

  private cleanup(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }

  ping(): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket is not connected');
    }

    const message: ClientMessage = {
      type: 'ping'
    };

    this.ws.send(JSON.stringify(message));
  }

  createRoom(playerName?: string): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket is not connected');
    }

    const message: ClientMessage = {
      type: 'create_room',
      playerName: playerName
    };

    this.ws.send(JSON.stringify(message));
  }

  joinRoom(roomId: string, playerName?: string): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket is not connected');
    }

    const message: ClientMessage = {
      type: 'join_room',
      roomId: roomId,
      playerName: playerName
    };

    this.ws.send(JSON.stringify(message));
  }

  startGame(roomId: string): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket is not connected');
    }

    const message: ClientMessage = {
      type: 'start_game',
      roomId: roomId
    };

    this.ws.send(JSON.stringify(message));
  }

  turnEnd(roomId: string): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket is not connected');
    }

    const message: ClientMessage = {
      type: 'turn_end',
      roomId: roomId
    };

    this.ws.send(JSON.stringify(message));
  }

  playCard(roomId: string, cardIndex: number, targetZone: PlayZone = 'battlefield', benchIndex?: number): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket is not connected');
    }

    const message: ClientMessage = {
      type: 'play_card',
      roomId: roomId,
      cardIndex: cardIndex,
      targetZone: targetZone,
      benchIndex: benchIndex
    };

    this.ws.send(JSON.stringify(message));
  }

  /**
   * カードをバトル場にプレイ
   */
  playCardToBattlefield(roomId: string, cardIndex: number): void {
    this.playCard(roomId, cardIndex, 'battlefield');
  }

  /**
   * カードをベンチにプレイ
   */
  playCardToBench(roomId: string, cardIndex: number, benchIndex: number): void {
    this.playCard(roomId, cardIndex, 'bench', benchIndex);
  }

  close(): void {
    this.cleanup();
    
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  get readyState(): number {
    return this.ws?.readyState ?? WebSocket.CLOSED;
  }

  get isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}