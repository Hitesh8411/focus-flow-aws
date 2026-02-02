import { saveSession } from "../api/saveSession";

/**
 * Storage - Handles localStorage persistence
 */
const STORAGE_KEYS = {
  CURRENT_SESSION: 'focusFlow_currentSession',
  SESSION_HISTORY: 'focusFlow_sessionHistory'
};

export class Storage {
  static saveCurrentSession(sessionState) {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENT_SESSION, JSON.stringify(sessionState));
      return true;
    } catch (error) {
      console.error('Failed to save current session:', error);
      return false;
    }
  }

  static getCurrentSession() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CURRENT_SESSION);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Failed to get current session:', error);
      return null;
    }
  }

  static clearCurrentSession() {
    try {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_SESSION);
      return true;
    } catch (error) {
      console.error('Failed to clear current session:', error);
      return false;
    }
  }

  static async saveSessionHistory(session) {
    try {
      // Get session ID
      const sessionId = localStorage.getItem("sessionId");
      
      const payload = {
        sessionId,
        ...session,
        date: new Date().toISOString().split("T")[0]
      };

      // ✅ MAIN: AWS persistence
      await saveSession(payload);

      // ✅ OPTIONAL: UI cache (safe to keep)
      const history = this.getSessionHistory();
      history.unshift({
        ...session,
        completedAt: new Date().toISOString()
      });
      
      // Keep only last 50 sessions
      const limitedHistory = history.slice(0, 50);
      localStorage.setItem(STORAGE_KEYS.SESSION_HISTORY, JSON.stringify(limitedHistory));
      return true;
    } catch (error) {
      console.error('Failed to save session history:', error);
      return false;
    }
  }

  static getSessionHistory() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SESSION_HISTORY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to get session history:', error);
      return [];
    }
  }

  static clearSessionHistory() {
    try {
      localStorage.removeItem(STORAGE_KEYS.SESSION_HISTORY);
      return true;
    } catch (error) {
      console.error('Failed to clear session history:', error);
      return false;
    }
  }
}
