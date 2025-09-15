import { useWebSocketConnection } from '../contexts/WebSocketContext';
import type { ConnectionState } from '../types/websocket';

interface ConnectionStatusProps {
  showDetails?: boolean;
  className?: string;
}

export default function ConnectionStatus({ 
  showDetails = false, 
  className = '' 
}: ConnectionStatusProps) {
  const { connectionState, connect, disconnect, error } = useWebSocketConnection();

  const getStatusInfo = (state: ConnectionState) => {
    switch (state) {
      case 'connected':
        return {
          text: '接続済み',
          color: 'text-green-600',
          bgColor: 'bg-green-100',
          icon: '🟢'
        };
      case 'connecting':
        return {
          text: '接続中...',
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-100',
          icon: '🟡'
        };
      case 'disconnected':
        return {
          text: '未接続',
          color: 'text-gray-600',
          bgColor: 'bg-gray-100',
          icon: '⚫'
        };
      case 'error':
        return {
          text: 'エラー',
          color: 'text-red-600',
          bgColor: 'bg-red-100',
          icon: '🔴'
        };
      default:
        return {
          text: '不明',
          color: 'text-gray-600',
          bgColor: 'bg-gray-100',
          icon: '❓'
        };
    }
  };

  const statusInfo = getStatusInfo(connectionState);

  const handleConnect = async () => {
    try {
      await connect();
    } catch (error) {
      console.error('Manual connection failed:', error);
    }
  };

  const handleDisconnect = () => {
    disconnect();
  };

  return (
    <div className={`connection-status ${className}`}>
      <div className={`status-indicator ${statusInfo.bgColor} ${statusInfo.color}`}>
        <span className="status-icon">{statusInfo.icon}</span>
        <span className="status-text">{statusInfo.text}</span>
      </div>

      {showDetails && (
        <div className="status-details">
          {error && (
            <div className="error-message">
              <span className="error-icon">⚠️</span>
              <span>{error}</span>
            </div>
          )}
          
          <div className="status-actions">
            {connectionState === 'disconnected' || connectionState === 'error' ? (
              <button 
                className="connect-button"
                onClick={handleConnect}
                disabled={connectionState === 'connecting'}
              >
                接続
              </button>
            ) : (
              <button 
                className="disconnect-button"
                onClick={handleDisconnect}
                disabled={connectionState === 'connecting'}
              >
                切断
              </button>
            )}
          </div>
        </div>
      )}

      <style jsx>{`
        .connection-status {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .status-indicator {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 500;
        }

        .status-icon {
          font-size: 12px;
        }

        .status-details {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .error-message {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px;
          background-color: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 4px;
          color: #dc2626;
          font-size: 12px;
        }

        .error-icon {
          font-size: 14px;
        }

        .status-actions {
          display: flex;
          gap: 8px;
        }

        .connect-button,
        .disconnect-button {
          padding: 6px 12px;
          border: none;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          transition: background-color 0.2s;
        }

        .connect-button {
          background-color: #10b981;
          color: white;
        }

        .connect-button:hover:not(:disabled) {
          background-color: #059669;
        }

        .disconnect-button {
          background-color: #ef4444;
          color: white;
        }

        .disconnect-button:hover:not(:disabled) {
          background-color: #dc2626;
        }

        .connect-button:disabled,
        .disconnect-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* Utility classes */
        .text-green-600 { color: #059669; }
        .text-yellow-600 { color: #d97706; }
        .text-gray-600 { color: #4b5563; }
        .text-red-600 { color: #dc2626; }
        .bg-green-100 { background-color: #dcfce7; }
        .bg-yellow-100 { background-color: #fef3c7; }
        .bg-gray-100 { background-color: #f3f4f6; }
        .bg-red-100 { background-color: #fef2f2; }
      `}</style>
    </div>
  );
}