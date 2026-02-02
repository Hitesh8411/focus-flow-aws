/**
 * SessionManager - Manages study/break cycle logic
 */
export class SessionManager {
  constructor(config) {
    this.sessionName = config.sessionName;
    this.studyDuration = config.studyDuration; // in minutes
    this.breakDuration = config.breakDuration; // in minutes
    this.totalCycles = config.totalCycles;
    
    this.currentCycle = 1;
    this.currentPhase = 'study'; // 'study' | 'break' | 'complete'
    this.isPaused = false;
    this.startTime = null;
    this.pausedTime = 0;
    this.totalStudyTime = 0; // in seconds
  }

  getCurrentPhase() {
    return this.currentPhase;
  }

  getCurrentCycle() {
    return this.currentCycle;
  }

  getTotalCycles() {
    return this.totalCycles;
  }

  getPhaseDuration() {
    return this.currentPhase === 'study' 
      ? this.studyDuration * 60 
      : this.breakDuration * 60;
  }

  start() {
    this.startTime = Date.now();
    this.isPaused = false;
    this.pausedTime = 0;
  }

  pause() {
    if (!this.isPaused && this.startTime) {
      this.isPaused = true;
      this.pausedTime = Date.now();
    }
  }

  resume() {
    if (this.isPaused && this.pausedTime) {
      const pauseDuration = Date.now() - this.pausedTime;
      this.startTime += pauseDuration;
      this.isPaused = false;
      this.pausedTime = 0;
    }
  }

  completePhase() {
    if (this.currentPhase === 'study') {
      this.totalStudyTime += this.studyDuration * 60;
      this.currentPhase = 'break';
    } else if (this.currentPhase === 'break') {
      this.currentCycle++;
      if (this.currentCycle > this.totalCycles) {
        this.currentPhase = 'complete';
      } else {
        this.currentPhase = 'study';
      }
    }
  }

  getState() {
    return {
      sessionName: this.sessionName,
      studyDuration: this.studyDuration,
      breakDuration: this.breakDuration,
      totalCycles: this.totalCycles,
      currentCycle: this.currentCycle,
      currentPhase: this.currentPhase,
      isPaused: this.isPaused,
      startTime: this.startTime,
      pausedTime: this.pausedTime,
      totalStudyTime: this.totalStudyTime
    };
  }

  restoreState(state) {
    this.sessionName = state.sessionName;
    this.studyDuration = state.studyDuration;
    this.breakDuration = state.breakDuration;
    this.totalCycles = state.totalCycles;
    this.currentCycle = state.currentCycle;
    this.currentPhase = state.currentPhase;
    this.isPaused = state.isPaused;
    this.startTime = state.startTime;
    this.pausedTime = state.pausedTime;
    this.totalStudyTime = state.totalStudyTime;
  }

  isComplete() {
    return this.currentPhase === 'complete';
  }
}
