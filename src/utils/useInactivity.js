import { useEffect, useRef } from 'react';

/**
 * Custom hook to detect user inactivity
 * Auto-pauses session when user becomes inactive
 */
export function useInactivity(onInactive, delay = 30000) {
  const timeoutRef = useRef(null);
  const lastActivityRef = useRef(Date.now());

  useEffect(() => {
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    
    const resetTimer = () => {
      lastActivityRef.current = Date.now();
      
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      timeoutRef.current = setTimeout(() => {
        const inactiveTime = Date.now() - lastActivityRef.current;
        if (inactiveTime >= delay) {
          onInactive();
        }
      }, delay);
    };

    // Handle visibility change (tab switch/minimize)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        onInactive();
      } else {
        resetTimer();
      }
    };

    // Initial timer
    resetTimer();

    // Add event listeners
    events.forEach(event => {
      window.addEventListener(event, resetTimer, { passive: true });
    });

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      events.forEach(event => {
        window.removeEventListener(event, resetTimer);
      });
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [onInactive, delay]);
}
