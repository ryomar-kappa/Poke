import React from 'react';
import { useWebSocketConnection } from '../contexts/WebSocketContext';

interface ConnectionStatusProps {
  showDetails?: boolean;
  className?: string;
}

export default function ConnectionStatus({ 
  showDetails = false, 
  className = '' 
}: ConnectionStatusProps) {
  const { connection, connect, disconnect, ping, isConnected, isConnecting, hasError } = useWebSocketConnection();

  const getStatusColor = () => {
    switch (connection.status) {
      case 'connected': return '#4CAF50';
      case 'connecting': return '#FF9800';
      case 'error': return '#F44336';
      case 'disconnected': return '#757575';
      default: return '#757575';
    }
  };

  const getStatusIcon = () => {
    switch (connection.status) {
      case 'connected': return '🟢';
      case 'connecting': return '🟡';
      case 'error': return '🔴';
      case 'disconnected': return '⚫';
      default: return '⚫';
    }
  };

  const getStatusText = () => {
    switch (connection.status) {
      case 'connected': return '接続済み';
      case 'connecting': return '接続中...';
      case 'error': return 'エラー';
      case 'disconnected': return '切断済み';
      default: return '不明';
    }
  };

  const handleConnect = async () => {
    try {
      await connect();
    } catch (error) {
      console.error('Connection failed:', error);
    }
  };

  const handleDisconnect = () => {
    disconnect();
  };

  const handlePing = () => {
    ping();
  };

  return (
    <div className={`connection-status ${className}`}>
      <div className="status-indicator">
        <span className="status-icon">{getStatusIcon()}</span>
        <span 
          className="status-text" 
          style={{ color: getStatusColor() }}
        >
          {getStatusText()}
        </span>
      </div>

      {showDetails && (
        <div className="connection-details">
          {connection.clientId && (
            <div className="detail-item">
              <span className="detail-label">クライアントID:</span>
              <span className="detail-value">{connection.clientId.slice(0, 8)}...</span>
            </div>
          )}
          
          {connection.latency && (
            <div className="detail-item">
              <span className="detail-label">レイテンシ:</span>
              <span className="detail-value">{connection.latency}ms</span>
            </div>
          )}

          {connection.error && (
            <div className="detail-item error">
              <span className="detail-label">エラー:</span>
              <span className="detail-value">{connection.error}</span>
            </div>
          )}
        </div>
      )}

      <div className="connection-controls">
        {!isConnected && !isConnecting && (
          <button 
            onClick={handleConnect}
            className="connect-button"
            disabled={isConnecting}
          >
            接続
          </button>
        )}

        {isConnected && (
          <>
            <button 
              onClick={handlePing}
              className="ping-button"
            >
              Ping
            </button>
            <button 
              onClick={handleDisconnect}
              className="disconnect-button"
            >
              切断
            </button>
          </>
        )}
      </div>

      <style jsx>{`
        .connection-status {
          padding: 16px;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          background: white;
          margin-bottom: 16px;
        }

        .status-indicator {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
        }

        .status-icon {
          font-size: 16px;
        }

        .status-text {
          font-weight: 600;
          font-size: 16px;
        }

        .connection-details {
          margin-bottom: 12px;
          padding: 8px;
          background: #f8f9fa;
          border-radius: 4px;
          font-size: 14px;
        }

        .detail-item {
          display: flex;
          justify-content: space-between;
          margin-bottom: 4px;
        }

        .detail-item:last-child {
          margin-bottom: 0;
        }

        .detail-label {
          color: #666;
        }

        .detail-value {
          color: #333;
          font-family: monospace;
        }

        .detail-item.error .detail-value {
          color: #F44336;
        }

        .connection-controls {
          display: flex;
          gap: 8px;
        }

        .connect-button, .disconnect-button, .ping-button {
          padding: 6px 12px;
          border: none;
          border-radius: 4px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.2s ease;
        }

        .connect-button {
          background-color: #4CAF50;
          color: white;
        }

        .connect-button:hover:not(:disabled) {
          background-color: #45a049;
        }

        .connect-button:disabled {
          background-color: #cccccc;
          cursor: not-allowed;
        }

        .disconnect-button {
          background-color: #F44336;
          color: white;
        }

        .disconnect-button:hover {
          background-color: #da190b;
        }

        .ping-button {
          background-color: #2196F3;
          color: white;
        }

        .ping-button:hover {
          background-color: #1976D2;
        }

        /* レスポンシブデザイン */
        @media (max-width: 600px) {
          .connection-status {
            padding: 12px;
          }

          .connection-controls {
            flex-direction: column;
          }

          .connect-button, .disconnect-button, .ping-button {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}