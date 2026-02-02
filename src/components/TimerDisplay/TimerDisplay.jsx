import { useMemo } from 'react';
import styles from '../../styles/components/TimerDisplay.module.css';

export default function TimerDisplay({ remainingTime, isPaused, phase, phaseDuration }) {
  const { minutes, seconds } = useMemo(() => {
    const mins = Math.floor(remainingTime / 60);
    const secs = Math.floor(remainingTime % 60);
    return {
      minutes: String(mins).padStart(2, '0'),
      seconds: String(secs).padStart(2, '0')
    };
  }, [remainingTime]);

  const progress = useMemo(() => {
    if (!phaseDuration || phaseDuration === 0) return 0;
    // Progress represents elapsed time (0 = start, 1 = complete)
    return Math.max(0, Math.min(1, 1 - (remainingTime / phaseDuration)));
  }, [remainingTime, phaseDuration]);

  const displayClasses = [
    styles.display,
    phase === 'break' ? styles.displayBreak : '',
    isPaused ? styles.displayPaused : ''
  ].filter(Boolean).join(' ');

  const progressCircleClass = phase === 'break' 
    ? `${styles.circleProgress} ${styles.circleProgressBreak}`
    : `${styles.circleProgress} ${styles.circleProgressStudy}`;

  return (
    <div className={displayClasses}>
      <div className={styles.circle}>
        <svg className={styles.svg} viewBox="0 0 200 200">
          <circle
            className={styles.circleBg}
            cx="100"
            cy="100"
            r="90"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            opacity="0.2"
          />
          <circle
            className={progressCircleClass}
            cx="100"
            cy="100"
            r="90"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 90}`}
            strokeDashoffset={`${2 * Math.PI * 90 * (1 - progress)}`}
            transform="rotate(-90 100 100)"
            style={{
              strokeDashoffset: `${2 * Math.PI * 90 * (1 - progress)}`,
              transition: 'stroke-dashoffset 0.3s ease'
            }}
          />
        </svg>
        <div className={styles.text}>
          <div className={styles.time}>
            {minutes}:{seconds}
          </div>
          {isPaused && (
            <div className={styles.pausedLabel}>Paused</div>
          )}
        </div>
      </div>
    </div>
  );
}
