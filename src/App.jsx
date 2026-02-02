import { useState, useEffect } from 'react';
import SessionForm from './components/SessionForm/SessionForm';
import Dashboard from './components/Dashboard/Dashboard';
import SessionHistory from './components/SessionHistory/SessionHistory';
import { Storage } from './utils/Storage';
import styles from './styles/App.module.css';
import { generateSessionId } from './utils/idGenerator';

function App() {
  const [currentSession, setCurrentSession] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [sessionHistory, setSessionHistory] = useState([]);

  // Initialize Session ID
  useEffect(() => {
    let sessionId = localStorage.getItem("sessionId");

    if (!sessionId) {
      sessionId = generateSessionId();
      localStorage.setItem("sessionId", sessionId);
    }
  }, []);

  // Load session history on mount
  useEffect(() => {
    const history = Storage.getSessionHistory();
    setSessionHistory(history);
  }, []);

  // Check for existing session on mount
  useEffect(() => {
    const savedSession = Storage.getCurrentSession();
    if (savedSession && savedSession.currentPhase !== 'complete') {
      setCurrentSession({
        sessionName: savedSession.sessionName,
        studyDuration: savedSession.studyDuration,
        breakDuration: savedSession.breakDuration,
        totalCycles: savedSession.totalCycles
      });
    }
  }, []);

  const handleStartSession = (config) => {
    setCurrentSession(config);
  };

  const handleSessionComplete = () => {
    setCurrentSession(null);
    // Refresh history
    const history = Storage.getSessionHistory();
    setSessionHistory(history);
  };

  const handleCancelSession = () => {
    setCurrentSession(null);
  };

  const handleShowHistory = () => {
    const history = Storage.getSessionHistory();
    setSessionHistory(history);
    setShowHistory(true);
  };

  const handleCloseHistory = () => {
    setShowHistory(false);
  };

  return (
    <div className={styles.app}>
      {!currentSession ? (
        <>
          <SessionForm onSubmit={handleStartSession} />
          {sessionHistory.length > 0 && (
            <button
              onClick={handleShowHistory}
              className={styles.historyButton}
              title="View Session History"
            >
              📊 History
            </button>
          )}
        </>
      ) : (
        <Dashboard
          sessionConfig={currentSession}
          onComplete={handleSessionComplete}
          onCancel={handleCancelSession}
        />
      )}

      {showHistory && (
        <SessionHistory
          sessions={sessionHistory}
          onClose={handleCloseHistory}
        />
      )}
    </div>
  );
}

export default App;
