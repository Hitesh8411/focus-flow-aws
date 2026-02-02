import { useState, useEffect, useCallback, useRef } from 'react';
import { SessionManager } from '../../utils/SessionManager';
import { Timer } from '../../utils/Timer';
import { Storage } from '../../utils/Storage';
import { QuoteService } from '../../utils/QuoteService';
import TimerDisplay from '../TimerDisplay/TimerDisplay';
import ProgressIndicator from '../ProgressIndicator/ProgressIndicator';
import BreakQuote from '../BreakQuote/BreakQuote';
import { useInactivity } from '../../utils/useInactivity';
import styles from '../../styles/components/Dashboard.module.css';

export default function Dashboard({ sessionConfig, onComplete, onCancel }) {
  const [sessionManager] = useState(() => new SessionManager(sessionConfig));
  const [timer, setTimer] = useState(null);
  const timerRef = useRef(null);
  const [remainingTime, setRemainingTime] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [breakQuote, setBreakQuote] = useState(null);
  const [isLoadingQuote, setIsLoadingQuote] = useState(false);
  const [saveIndicator, setSaveIndicator] = useState(false);

  // Auto-save every 10 seconds
  useEffect(() => {
    if (!timer || isPaused) return;

    const saveInterval = setInterval(() => {
      const state = sessionManager.getState();
      const timerState = {
        remaining: timer.getRemaining(),
        isRunning: timer.isRunning
      };
      
      Storage.saveCurrentSession({
        ...state,
        timerState
      });
      
      setSaveIndicator(true);
      setTimeout(() => setSaveIndicator(false), 2000);
    }, 10000);

    return () => clearInterval(saveInterval);
  }, [timer, isPaused, sessionManager]);

  // Initialize timer
  useEffect(() => {
    const phaseDuration = sessionManager.getPhaseDuration();
    
    const phaseCompleteHandler = () => {
      const currentTimer = timerRef.current;
      if (!currentTimer) return;
      
      sessionManager.completePhase();
      
      if (sessionManager.isComplete()) {
        // Save to history
        const state = sessionManager.getState();
        Storage.saveSessionHistory({
          sessionName: state.sessionName,
          totalStudyTime: state.totalStudyTime,
          totalCycles: state.totalCycles,
          completed: true
        });
        
        Storage.clearCurrentSession();
        onComplete();
      } else {
        // Start next phase
        const newPhaseDuration = sessionManager.getPhaseDuration();
        currentTimer.reset(newPhaseDuration);
        setRemainingTime(newPhaseDuration);
        currentTimer.start();
        
        // Fetch quote for break
        if (sessionManager.getCurrentPhase() === 'break') {
          setIsLoadingQuote(true);
          QuoteService.fetchQuote()
            .then(quote => {
              setBreakQuote(quote);
              setIsLoadingQuote(false);
            })
            .catch(() => {
              setIsLoadingQuote(false);
            });
        } else {
          setBreakQuote(null);
        }
      }
    };
    
    const newTimer = new Timer(
      phaseDuration,
      (remaining) => setRemainingTime(remaining),
      phaseCompleteHandler
    );

    timerRef.current = newTimer;

    // Restore from storage if available
    const savedSession = Storage.getCurrentSession();
    if (savedSession && savedSession.timerState && savedSession.currentPhase !== 'complete') {
      sessionManager.restoreState(savedSession);
      const savedPhaseDuration = sessionManager.getPhaseDuration();
      newTimer.reset(savedSession.timerState.remaining);
      setRemainingTime(savedSession.timerState.remaining);
      setIsPaused(savedSession.isPaused);
      
      if (!savedSession.isPaused && savedSession.timerState.isRunning) {
        newTimer.resume();
      }
    } else {
      sessionManager.start();
      newTimer.start();
    }

    setTimer(newTimer);
    setRemainingTime(phaseDuration);

    return () => {
      if (newTimer) {
        newTimer.destroy();
      }
      timerRef.current = null;
    };
  }, []);

  // Fetch quote when entering break phase
  useEffect(() => {
    const currentPhase = sessionManager.getCurrentPhase();
    if (currentPhase === 'break' && !breakQuote && !isLoadingQuote) {
      setIsLoadingQuote(true);
      QuoteService.fetchQuote()
        .then(quote => {
          setBreakQuote(quote);
          setIsLoadingQuote(false);
        })
        .catch(() => {
          setIsLoadingQuote(false);
        });
    } else if (currentPhase === 'study') {
      setBreakQuote(null);
    }
  }, [sessionManager, breakQuote, isLoadingQuote]);


  const handlePause = useCallback(() => {
    if (isPaused) {
      timer.resume();
      sessionManager.resume();
      setIsPaused(false);
    } else {
      timer.pause();
      sessionManager.pause();
      setIsPaused(true);
    }
  }, [timer, sessionManager, isPaused]);

  const handleCancel = useCallback(() => {
    if (timer) {
      timer.stop();
    }
    Storage.clearCurrentSession();
    onCancel();
  }, [timer, onCancel]);

  // Inactivity handling
  useInactivity(() => {
    if (!isPaused && timer && timer.isRunning) {
      handlePause();
    }
  }, 30000);

  const currentPhase = sessionManager.getCurrentPhase();
  const currentCycle = sessionManager.getCurrentCycle();
  const totalCycles = sessionManager.getTotalCycles();

  const dashboardClasses = [
    styles.dashboard,
    currentPhase === 'break' ? styles.dashboardBreak : '',
    currentPhase === 'complete' ? styles.dashboardComplete : ''
  ].filter(Boolean).join(' ');

  return (
    <div className={dashboardClasses}>
      <div className={styles.header}>
        <h2 className={styles.title}>{sessionManager.sessionName}</h2>
        {saveIndicator && (
          <span className={styles.saveIndicator}>Progress saved</span>
        )}
      </div>

      <div className={styles.content}>
        <div className={styles.phaseIndicator}>
          {currentPhase === 'study' && (
            <div className={`${styles.phaseBadge} ${styles.phaseStudy}`}>
              <span className={styles.phaseEmoji}>🧑‍💻</span>
              <span className={styles.phaseText}>Studying</span>
            </div>
          )}
          {currentPhase === 'break' && (
            <div className={`${styles.phaseBadge} ${styles.phaseBreak}`}>
              <span className={styles.phaseEmoji}>☕</span>
              <span className={styles.phaseText}>Break</span>
            </div>
          )}
          {currentPhase === 'complete' && (
            <div className={`${styles.phaseBadge} ${styles.phaseComplete}`}>
              <span className={styles.phaseEmoji}>🎉</span>
              <span className={styles.phaseText}>Session Complete</span>
            </div>
          )}
        </div>

        {currentPhase !== 'complete' && (
          <>
            <TimerDisplay
              remainingTime={remainingTime}
              isPaused={isPaused}
              phase={currentPhase}
              phaseDuration={sessionManager.getPhaseDuration()}
            />

            <ProgressIndicator
              currentCycle={currentCycle}
              totalCycles={totalCycles}
              phase={currentPhase}
            />

            {currentPhase === 'break' && (
              <BreakQuote
                quote={breakQuote}
                isLoading={isLoadingQuote}
              />
            )}

            <div className={styles.controls}>
              <button
                onClick={handlePause}
                className={`${styles.controlButton} ${styles.controlButtonPrimary}`}
              >
                {isPaused ? '▶ Resume' : '⏸ Pause'}
              </button>
              <button
                onClick={handleCancel}
                className={`${styles.controlButton} ${styles.controlButtonSecondary}`}
              >
                Cancel Session
              </button>
            </div>
          </>
        )}

        {currentPhase === 'complete' && (
          <div className={styles.completionMessage}>
            <p className={styles.completionText}>
              Great job! You completed all {totalCycles} cycles.
            </p>
            <button
              onClick={onCancel}
              className={`${styles.controlButton} ${styles.controlButtonPrimary}`}
            >
              Start New Session
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
