import { useState } from 'react';
import { Storage } from '../../utils/Storage';
import styles from '../../styles/components/SessionHistory.module.css';

export default function SessionHistory({ sessions, onClose }) {
  const [selectedSession, setSelectedSession] = useState(null);

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className={styles.history}>
      <div className={styles.header}>
        <h2>Session History</h2>
        <button onClick={onClose} className={styles.closeButton}>×</button>
      </div>

      {sessions.length === 0 ? (
        <div className={styles.empty}>
          <p>No completed sessions yet.</p>
          <p className={styles.emptySubtitle}>Start your first session to see it here!</p>
        </div>
      ) : (
        <div className={styles.list}>
          {sessions.map((session, index) => (
            <div
              key={index}
              className={`${styles.item} ${selectedSession === index ? styles.itemSelected : ''}`}
              onClick={() => setSelectedSession(selectedSession === index ? null : index)}
            >
              <div className={styles.itemHeader}>
                <h3 className={styles.itemName}>{session.sessionName}</h3>
                <span className={`${styles.itemStatus} ${session.completed ? styles.statusComplete : styles.statusIncomplete}`}>
                  {session.completed ? '✓' : '○'}
                </span>
              </div>
              
              <div className={styles.itemDetails}>
                <div className={styles.itemDetail}>
                  <span className={styles.detailLabel}>Study Time:</span>
                  <span className={styles.detailValue}>{formatTime(session.totalStudyTime)}</span>
                </div>
                <div className={styles.itemDetail}>
                  <span className={styles.detailLabel}>Cycles:</span>
                  <span className={styles.detailValue}>{session.totalCycles}</span>
                </div>
                {session.completedAt && (
                  <div className={styles.itemDetail}>
                    <span className={styles.detailLabel}>Completed:</span>
                    <span className={styles.detailValue}>{formatDate(session.completedAt)}</span>
                  </div>
                )}
              </div>

              {selectedSession === index && (
                <div className={styles.itemExpanded}>
                  <div className={styles.expandedSection}>
                    <h4>Session Summary</h4>
                    <p><strong>Status:</strong> {session.completed ? 'Completed' : 'Incomplete'}</p>
                    <p><strong>Total Study Time:</strong> {formatTime(session.totalStudyTime)}</p>
                    <p><strong>Total Cycles:</strong> {session.totalCycles}</p>
                    {session.completedAt && (
                      <p><strong>Completed At:</strong> {formatDate(session.completedAt)}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
