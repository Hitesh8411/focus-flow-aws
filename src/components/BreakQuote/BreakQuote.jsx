import styles from '../../styles/components/BreakQuote.module.css';

export default function BreakQuote({ quote, isLoading }) {
  if (isLoading) {
    return (
      <div className={styles.quote}>
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p>Fetching motivation...</p>
        </div>
      </div>
    );
  }

  if (!quote) {
    return null;
  }

  return (
    <div className={styles.quote}>
      <div className={styles.content}>
        <p className={styles.text}>"{quote.content}"</p>
        <p className={styles.author}>— {quote.author}</p>
      </div>
    </div>
  );
}
