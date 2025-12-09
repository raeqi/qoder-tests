/**
 * Session Tracker
 * Manages pomodoro session counting and daily statistics
 */

import StorageManager from './storage-manager.js';

class SessionTracker {
    constructor() {
        this.storageManager = new StorageManager();
        this.todayCount = this.storageManager.getTodayCount();
    }

    /**
     * Get the current count of completed pomodoros for today
     * @returns {number} Number of completed pomodoros
     */
    getTodayCount() {
        return this.todayCount;
    }

    /**
     * Increment the count of completed pomodoros
     * Called when a work session is successfully completed
     */
    incrementCount() {
        this.storageManager.incrementTodayCount();
        this.todayCount = this.storageManager.getTodayCount();
        return this.todayCount;
    }

    /**
     * Refresh today's count from storage
     * Useful for handling date changes or multiple tabs
     */
    refresh() {
        this.todayCount = this.storageManager.getTodayCount();
        return this.todayCount;
    }

    /**
     * Reset all session data (for testing purposes)
     */
    reset() {
        this.storageManager.clearAll();
        this.todayCount = 0;
    }
}

export default SessionTracker;
