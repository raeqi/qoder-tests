// Storage Manager - Handles localStorage operations
class StorageManager {
    constructor() {
        this.STORAGE_KEYS = {
            COUNT: 'pomodoro_count',
            DATE: 'pomodoro_date'
        };
    }

    getTodayDate() {
        return new Date().toISOString().split('T')[0];
    }

    loadSessionData() {
        try {
            const storedDate = localStorage.getItem(this.STORAGE_KEYS.DATE);
            const storedCount = localStorage.getItem(this.STORAGE_KEYS.COUNT);
            const today = this.getTodayDate();

            // Check if stored date matches today
            if (storedDate === today && storedCount !== null) {
                return {
                    completedCount: parseInt(storedCount, 10) || 0,
                    lastSessionDate: storedDate
                };
            } else {
                // New day or no data - reset count
                this.saveSessionData(0);
                return {
                    completedCount: 0,
                    lastSessionDate: today
                };
            }
        } catch (error) {
            console.error('Error loading session data:', error);
            return {
                completedCount: 0,
                lastSessionDate: this.getTodayDate()
            };
        }
    }

    saveSessionData(count) {
        try {
            const today = this.getTodayDate();
            localStorage.setItem(this.STORAGE_KEYS.COUNT, count.toString());
            localStorage.setItem(this.STORAGE_KEYS.DATE, today);
        } catch (error) {
            console.error('Error saving session data:', error);
        }
    }

    incrementCompletedCount() {
        const data = this.loadSessionData();
        const newCount = data.completedCount + 1;
        this.saveSessionData(newCount);
        return newCount;
    }
}

// Notification Manager - Handles desktop notifications
class NotificationManager {
    constructor() {
        this.notificationSupported = 'Notification' in window;
        this.permission = this.notificationSupported ? Notification.permission : 'denied';
    }

    async requestPermission() {
        if (!this.notificationSupported) {
            return 'denied';
        }

        if (this.permission === 'default') {
            this.permission = await Notification.requestPermission();
        }

        return this.permission;
    }

    showNotification(title, body) {
        if (!this.notificationSupported || this.permission !== 'granted') {
            console.log('Notification:', title, body);
            return null;
        }

        try {
            return new Notification(title, {
                body: body,
                icon: '🍅',
                badge: '🍅',
                requireInteraction: false,
                silent: false
            });
        } catch (error) {
            console.error('Error showing notification:', error);
            return null;
        }
    }

    isPermissionGranted() {
        return this.notificationSupported && this.permission === 'granted';
    }

    isPermissionDenied() {
        return !this.notificationSupported || this.permission === 'denied';
    }
}

// Timer Engine - Manages timer logic and state
class TimerEngine {
    constructor() {
        this.WORK_TIME = 25 * 60; // 25 minutes in seconds
        this.BREAK_TIME = 5 * 60; // 5 minutes in seconds
        
        this.currentMode = 'work'; // 'work' or 'break'
        this.timeRemaining = this.WORK_TIME;
        this.isRunning = false;
        this.isPaused = false;
        
        this.startTimestamp = null;
        this.pausedTimeRemaining = null;
        this.intervalId = null;
        
        this.onTick = null; // Callback for UI updates
        this.onComplete = null; // Callback for session completion
        this.onModeChange = null; // Callback for mode changes
    }

    start() {
        if (this.isRunning) return;

        this.isRunning = true;
        this.isPaused = false;
        
        // Use paused time if resuming, otherwise use current timeRemaining
        const initialTime = this.pausedTimeRemaining !== null 
            ? this.pausedTimeRemaining 
            : this.timeRemaining;
        
        this.startTimestamp = Date.now();
        this.pausedTimeRemaining = null;
        
        // Start the countdown interval
        this.intervalId = setInterval(() => {
            this.updateTimer(initialTime);
        }, 100); // Update every 100ms for smoother display
    }

    updateTimer(initialTime) {
        const elapsed = Math.floor((Date.now() - this.startTimestamp) / 1000);
        this.timeRemaining = Math.max(0, initialTime - elapsed);

        if (this.onTick) {
            this.onTick(this.timeRemaining);
        }

        if (this.timeRemaining <= 0) {
            this.complete();
        }
    }

    pause() {
        if (!this.isRunning) return;

        this.isRunning = false;
        this.isPaused = true;
        this.pausedTimeRemaining = this.timeRemaining;
        
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    reset() {
        this.isRunning = false;
        this.isPaused = false;
        this.pausedTimeRemaining = null;
        
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }

        // Reset to appropriate time based on current mode
        this.timeRemaining = this.currentMode === 'work' ? this.WORK_TIME : this.BREAK_TIME;
        
        if (this.onTick) {
            this.onTick(this.timeRemaining);
        }
    }

    complete() {
        this.isRunning = false;
        this.isPaused = false;
        
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }

        const completedMode = this.currentMode;
        
        // Switch mode
        this.currentMode = this.currentMode === 'work' ? 'break' : 'work';
        this.timeRemaining = this.currentMode === 'work' ? this.WORK_TIME : this.BREAK_TIME;
        this.pausedTimeRemaining = null;

        if (this.onComplete) {
            this.onComplete(completedMode);
        }

        if (this.onModeChange) {
            this.onModeChange(this.currentMode);
        }

        if (this.onTick) {
            this.onTick(this.timeRemaining);
        }
    }

    getFormattedTime() {
        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = this.timeRemaining % 60;
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    getCurrentMode() {
        return this.currentMode;
    }

    getIsRunning() {
        return this.isRunning;
    }
}

// Main Application Controller
class PomodoroApp {
    constructor() {
        this.timer = new TimerEngine();
        this.storage = new StorageManager();
        this.notifications = new NotificationManager();
        
        this.completedCount = 0;
        
        this.initializeUI();
        this.initializeTimer();
        this.loadSessionData();
        this.checkNotificationPermission();
    }

    initializeUI() {
        // Get DOM elements
        this.timerDisplay = document.getElementById('timerDisplay');
        this.modeText = document.getElementById('modeText');
        this.startPauseBtn = document.getElementById('startPauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.completedCountDisplay = document.getElementById('completedCount');
        this.notificationWarning = document.getElementById('notificationWarning');
        
        // Attach event listeners
        this.startPauseBtn.addEventListener('click', () => this.handleStartPause());
        this.resetBtn.addEventListener('click', () => this.handleReset());
    }

    initializeTimer() {
        // Set up timer callbacks
        this.timer.onTick = (timeRemaining) => {
            this.updateTimerDisplay();
        };

        this.timer.onComplete = (completedMode) => {
            this.handleSessionComplete(completedMode);
        };

        this.timer.onModeChange = (newMode) => {
            this.updateModeDisplay(newMode);
        };

        // Initial display
        this.updateTimerDisplay();
        this.updateModeDisplay(this.timer.getCurrentMode());
    }

    loadSessionData() {
        const sessionData = this.storage.loadSessionData();
        this.completedCount = sessionData.completedCount;
        this.updateCompletedCountDisplay();
    }

    async checkNotificationPermission() {
        if (this.notifications.isPermissionDenied()) {
            this.notificationWarning.style.display = 'block';
        }
    }

    async handleStartPause() {
        if (this.timer.getIsRunning()) {
            // Pause the timer
            this.timer.pause();
            this.startPauseBtn.textContent = 'Start';
        } else {
            // Request notification permission on first start if needed
            if (this.notifications.permission === 'default') {
                await this.notifications.requestPermission();
                this.checkNotificationPermission();
            }
            
            // Start or resume the timer
            this.timer.start();
            this.startPauseBtn.textContent = 'Pause';
        }
    }

    handleReset() {
        this.timer.reset();
        this.startPauseBtn.textContent = 'Start';
    }

    handleSessionComplete(completedMode) {
        // Add visual feedback
        this.timerDisplay.classList.add('complete');
        setTimeout(() => {
            this.timerDisplay.classList.remove('complete');
        }, 1500);

        // Increment count only for completed work sessions
        if (completedMode === 'work') {
            this.completedCount = this.storage.incrementCompletedCount();
            this.updateCompletedCountDisplay();
        }

        // Show notification
        const title = completedMode === 'work' 
            ? 'Work Session Complete! 🎉' 
            : 'Break Complete! 💪';
        const body = completedMode === 'work'
            ? 'Time for a break. Great job!'
            : 'Break is over. Ready to focus again?';
        
        this.notifications.showNotification(title, body);

        // Update button state
        this.startPauseBtn.textContent = 'Start';
    }

    updateTimerDisplay() {
        this.timerDisplay.textContent = this.timer.getFormattedTime();
    }

    updateModeDisplay(mode) {
        this.modeText.textContent = mode.toUpperCase();
        document.body.className = mode + '-mode';
    }

    updateCompletedCountDisplay() {
        this.completedCountDisplay.textContent = this.completedCount;
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const app = new PomodoroApp();
});
