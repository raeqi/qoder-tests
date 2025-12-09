/**
 * Timer Controller
 * Manages countdown logic, timer state, and session transitions
 */

const WORK_DURATION = 25 * 60; // 25 minutes in seconds
const BREAK_DURATION = 5 * 60; // 5 minutes in seconds

const TimerState = {
    IDLE: 'idle',
    WORKING: 'working',
    ON_BREAK: 'onBreak',
    PAUSED: 'paused'
};

const SessionType = {
    WORK: 'work',
    BREAK: 'break'
};

class TimerController {
    constructor(notificationManager, sessionTracker, onUpdate, onComplete) {
        this.notificationManager = notificationManager;
        this.sessionTracker = sessionTracker;
        this.onUpdate = onUpdate; // Callback for UI updates
        this.onComplete = onComplete; // Callback for session completion

        this.state = TimerState.IDLE;
        this.sessionType = SessionType.WORK;
        this.timeRemaining = WORK_DURATION;
        this.intervalId = null;
        this.stateBeforePause = null;
    }

    /**
     * Start a work or break session
     * @param {string} type - 'work' or 'break'
     */
    start(type = SessionType.WORK) {
        if (this.state !== TimerState.IDLE && this.state !== TimerState.PAUSED) {
            console.warn('Timer is already running');
            return;
        }

        // If resuming from pause, keep current time
        if (this.state === TimerState.PAUSED) {
            this.state = this.stateBeforePause;
            this.stateBeforePause = null;
        } else {
            // Starting fresh session
            this.sessionType = type;
            this.timeRemaining = type === SessionType.WORK ? WORK_DURATION : BREAK_DURATION;
            this.state = type === SessionType.WORK ? TimerState.WORKING : TimerState.ON_BREAK;
        }

        // Request notification permission on first start
        if (!this.notificationManager.isEnabled()) {
            this.notificationManager.requestPermission();
        }

        this.startCountdown();
        this.notifyUpdate();
    }

    /**
     * Start the countdown interval
     */
    startCountdown() {
        // Clear any existing interval
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }

        this.intervalId = setInterval(() => {
            this.timeRemaining--;

            if (this.timeRemaining <= 0) {
                this.completeSession();
            } else {
                this.notifyUpdate();
            }
        }, 1000);
    }

    /**
     * Pause the current session
     */
    pause() {
        if (this.state !== TimerState.WORKING && this.state !== TimerState.ON_BREAK) {
            console.warn('No active session to pause');
            return;
        }

        this.stateBeforePause = this.state;
        this.state = TimerState.PAUSED;
        
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }

        this.notifyUpdate();
    }

    /**
     * Resume from paused state
     */
    resume() {
        if (this.state !== TimerState.PAUSED) {
            console.warn('Timer is not paused');
            return;
        }

        this.start(this.sessionType);
    }

    /**
     * Reset the current session
     */
    reset() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }

        this.state = TimerState.IDLE;
        this.timeRemaining = this.sessionType === SessionType.WORK ? WORK_DURATION : BREAK_DURATION;
        this.stateBeforePause = null;

        this.notifyUpdate();
    }

    /**
     * Handle session completion
     */
    completeSession() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }

        const completedType = this.sessionType;

        // Increment pomodoro count only for completed work sessions
        if (completedType === SessionType.WORK) {
            this.sessionTracker.incrementCount();
            this.notificationManager.notifyWorkComplete();
        } else {
            this.notificationManager.notifyBreakComplete();
        }

        // Reset state to idle
        this.state = TimerState.IDLE;
        
        // Prepare for next session (alternate between work and break)
        this.sessionType = completedType === SessionType.WORK ? SessionType.BREAK : SessionType.WORK;
        this.timeRemaining = this.sessionType === SessionType.WORK ? WORK_DURATION : BREAK_DURATION;

        // Notify completion with session type info
        if (this.onComplete) {
            this.onComplete(completedType, this.sessionType);
        }

        this.notifyUpdate();
    }

    /**
     * Notify UI of state changes
     */
    notifyUpdate() {
        if (this.onUpdate) {
            this.onUpdate({
                state: this.state,
                sessionType: this.sessionType,
                timeRemaining: this.timeRemaining,
                formattedTime: this.formatTime(this.timeRemaining),
                isPaused: this.state === TimerState.PAUSED
            });
        }
    }

    /**
     * Format seconds to MM:SS
     * @param {number} seconds - Time in seconds
     * @returns {string} Formatted time string
     */
    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    /**
     * Get current timer state
     * @returns {Object} Current state information
     */
    getState() {
        return {
            state: this.state,
            sessionType: this.sessionType,
            timeRemaining: this.timeRemaining,
            formattedTime: this.formatTime(this.timeRemaining),
            isPaused: this.state === TimerState.PAUSED
        };
    }
}

export { TimerController, TimerState, SessionType };
