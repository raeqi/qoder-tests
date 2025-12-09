/**
 * Storage Manager
 * Handles localStorage operations for pomodoro session records
 * Implements 30-day data retention policy
 */

const STORAGE_KEY = 'pomodoro_records';
const RETENTION_DAYS = 30;

class StorageManager {
    constructor() {
        this.records = this.loadRecords();
        this.cleanup();
    }

    /**
     * Load records from localStorage
     * @returns {Array} Array of session records
     */
    loadRecords() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error loading records from localStorage:', error);
            return [];
        }
    }

    /**
     * Save records to localStorage
     */
    saveRecords() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.records));
        } catch (error) {
            console.error('Error saving records to localStorage:', error);
            // Handle quota exceeded error gracefully
            if (error.name === 'QuotaExceededError') {
                console.warn('localStorage quota exceeded, attempting cleanup...');
                this.cleanup();
                try {
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.records));
                } catch (retryError) {
                    console.error('Failed to save even after cleanup:', retryError);
                }
            }
        }
    }

    /**
     * Get today's date in YYYY-MM-DD format
     * @returns {string} Date string
     */
    getTodayDate() {
        const today = new Date();
        return today.toISOString().split('T')[0];
    }

    /**
     * Get record for a specific date
     * @param {string} date - Date in YYYY-MM-DD format
     * @returns {Object|null} Record object or null if not found
     */
    getRecordByDate(date) {
        return this.records.find(record => record.date === date) || null;
    }

    /**
     * Get today's completed pomodoro count
     * @returns {number} Number of completed pomodoros today
     */
    getTodayCount() {
        const today = this.getTodayDate();
        const record = this.getRecordByDate(today);
        return record ? record.completedPomodoros : 0;
    }

    /**
     * Increment today's pomodoro count
     */
    incrementTodayCount() {
        const today = this.getTodayDate();
        const existingRecord = this.getRecordByDate(today);

        if (existingRecord) {
            existingRecord.completedPomodoros += 1;
        } else {
            this.records.push({
                date: today,
                completedPomodoros: 1
            });
        }

        this.saveRecords();
    }

    /**
     * Remove records older than RETENTION_DAYS
     */
    cleanup() {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - RETENTION_DAYS);
        const cutoffString = cutoffDate.toISOString().split('T')[0];

        const originalLength = this.records.length;
        this.records = this.records.filter(record => record.date >= cutoffString);

        if (this.records.length < originalLength) {
            console.log(`Cleaned up ${originalLength - this.records.length} old records`);
            this.saveRecords();
        }
    }

    /**
     * Clear all records (for testing or reset purposes)
     */
    clearAll() {
        this.records = [];
        this.saveRecords();
    }
}

export default StorageManager;
