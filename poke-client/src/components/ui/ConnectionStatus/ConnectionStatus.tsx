import React from 'react';
import { useWebSocketConnection } from '../../../contexts/WebSocketContext';
import styles from './ConnectionStatus.module.css';

interface ConnectionStatusProps {
  showDetails?: boolean;
  className?: string;
}

export default function ConnectionStatus({ 
  showDetails = false, 
  className = '' 
}: ConnectionStatusProps) {
  const { connection, connect, disconnect, ping, isConnected, isConnecting, hasError } = useWebSocketConnection();

  const getStatusClass = () => {
    switch (connection.status) {
      case 'connected': return styles.statusTextConnected;
      case 'connecting': return styles.statusTextConnecting;
      case 'error': return styles.statusTextError;
      case 'disconnected': return styles.statusTextDisconnected;
      default: return styles.statusTextDisconnected;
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
    <div className={`${styles.connectionStatus} ${className}`}>
      <div className={styles.statusIndicator}>
        <span className={styles.statusIcon}>{getStatusIcon()}</span>
        <span className={`${styles.statusText} ${getStatusClass()}`}>
          {getStatusText()}
        </span>
      </div>

      {showDetails && (
        <div className={styles.connectionDetails}>
          {connection.clientId && (
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>クライアントID:</span>
              <span className={styles.detailValue}>{connection.clientId.slice(0, 8)}...</span>
            </div>
          )}
          
          {connection.latency && (
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>レイテンシ:</span>
              <span className={styles.detailValue}>{connection.latency}ms</span>
            </div>
          )}

          {connection.error && (
            <div className={`${styles.detailItem} ${styles.detailItemError}`}>
              <span className={styles.detailLabel}>エラー:</span>
              <span className={styles.detailValue}>{connection.error}</span>
            </div>
          )}
        </div>
      )}

      <div className={styles.connectionControls}>
        {!isConnected && !isConnecting && (
          <button 
            onClick={handleConnect}
            className={`${styles.controlButton} ${styles.connectButton}`}
            disabled={isConnecting}
          >
            接続
          </button>
        )}

        {isConnected && (
          <>
            <button 
              onClick={handlePing}
              className={`${styles.controlButton} ${styles.pingButton}`}
            >
              Ping
            </button>
            <button 
              onClick={handleDisconnect}
              className={`${styles.controlButton} ${styles.disconnectButton}`}
            >
              切断
            </button>
          </>
        )}
      </div>
    </div>
  );
}