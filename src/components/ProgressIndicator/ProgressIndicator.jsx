import styles from '../../styles/components/ProgressIndicator.module.css';

export default function ProgressIndicator({ currentCycle, totalCycles, phase }) {
  const progress = (currentCycle / totalCycles) * 100;

  const fillClass = phase === 'break' 
    ? `${styles.fill} ${styles.fillBreak}`
    : `${styles.fill} ${styles.fillStudy}`;

  return (
    <div className={styles.indicator}>
      <div className={styles.header}>
        <span className={styles.label}>
          Cycle {currentCycle} of {totalCycles}
        </span>
        <span className={styles.percentage}>
          {Math.round(progress)}%
        </span>
      </div>
      <div className={styles.bar}>
        <div
          className={fillClass}
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className={styles.cycles}>
        {Array.from({ length: totalCycles }, (_, i) => {
          let dotClass = styles.cycleDot;
          if (i + 1 < currentCycle) {
            dotClass += ` ${styles.cycleDotComplete}`;
          } else if (i + 1 === currentCycle) {
            dotClass += ` ${styles.cycleDotActive}`;
            dotClass += phase === 'break' 
              ? ` ${styles.cycleDotActiveBreak}`
              : ` ${styles.cycleDotActiveStudy}`;
          } else {
            dotClass += ` ${styles.cycleDotPending}`;
          }
          return (
            <div
              key={i}
              className={dotClass}
            />
          );
        })}
      </div>
    </div>
  );
}
