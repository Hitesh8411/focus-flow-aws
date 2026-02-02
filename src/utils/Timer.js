/**
 * Timer - Precise countdown timer with pause/resume support
 */
export class Timer {
  constructor(duration, onTick, onComplete) {
    this.duration = duration; // in seconds
    this.remaining = duration;
    this.onTick = onTick;
    this.onComplete = onComplete;
    this.intervalId = null;
    this.startTime = null;
    this.pausedTime = null;
    this.isRunning = false;
  }

  start() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    this.startTime = Date.now() - (this.duration - this.remaining) * 1000;
    
    this.intervalId = setInterval(() => {
      const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
      this.remaining = Math.max(0, this.duration - elapsed);
      
      if (this.onTick) {
        this.onTick(this.remaining);
      }
      
      if (this.remaining <= 0) {
        this.stop();
        if (this.onComplete) {
          this.onComplete();
        }
      }
    }, 100);
  }

  pause() {
    if (!this.isRunning) return;
    
    this.isRunning = false;
    this.pausedTime = Date.now();
    
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  resume() {
    if (this.isRunning || !this.pausedTime) return;
    
    const pauseDuration = Date.now() - this.pausedTime;
    this.startTime += pauseDuration;
    this.pausedTime = null;
    this.isRunning = true;
    
    this.intervalId = setInterval(() => {
      const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
      this.remaining = Math.max(0, this.duration - elapsed);
      
      if (this.onTick) {
        this.onTick(this.remaining);
      }
      
      if (this.remaining <= 0) {
        this.stop();
        if (this.onComplete) {
          this.onComplete();
        }
      }
    }, 100);
  }

  stop() {
    this.isRunning = false;
    
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  reset(newDuration) {
    this.stop();
    this.duration = newDuration;
    this.remaining = newDuration;
    this.startTime = null;
    this.pausedTime = null;
  }

  getRemaining() {
    return this.remaining;
  }

  destroy() {
    this.stop();
    this.onTick = null;
    this.onComplete = null;
  }
}
