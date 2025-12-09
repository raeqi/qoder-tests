/**
 * Main Application
 * Integrates all components and handles UI interactions
 */

import NotificationManager from './notification-manager.js';
import SessionTracker from './session-tracker.js';
import { TimerController, TimerState, SessionType } from './timer-controller.js';

class PomodoroApp {
    constructor() {
        // Initialize managers
        this.notificationManager = new NotificationManager();
        this.sessionTracker = new SessionTracker();
        this.timerController = new TimerController(
            this.notificationManager,
            this.sessionTracker,
            this.handleTimerUpdate.bind(this),
            this.handleSessionComplete.bind(this)
        );

        // Get DOM elements
        this.elements = {
            timer: document.getElementById('timer'),
            sessionType: document.getElementById('session-type'),
            pomodoroCount: document.getElementById('pomodoro-count'),
            startBtn: document.getElementById('start-btn'),
            pauseBtn: document.getElementById('pause-btn'),
            resetBtn: document.getElementById('reset-btn'),
            container: document.querySelector('.container')
        };

        // Initialize UI
        this.initUI();
        this.attachEventListeners();
    }

    /**
     * Initialize UI with current state
     */
    initUI() {
        // Display initial pomodoro count
        this.updatePomodoroCount();

        // Display initial timer state
        const state = this.timerController.getState();
        this.updateTimerDisplay(state);
    }

    /**
     * Attach event listeners to buttons
     */
    attachEventListeners() {
        this.elements.startBtn.addEventListener('click', () => this.handleStart());
        this.elements.pauseBtn.addEventListener('click', () => this.handlePause());
        this.elements.resetBtn.addEventListener('click', () => this.handleReset());
    }

    /**
     * Handle start button click
     */
    handleStart() {
        const currentState = this.timerController.getState();
        this.timerController.start(currentState.sessionType);
        
        // Update button states
        this.elements.startBtn.disabled = true;
        this.elements.pauseBtn.disabled = false;
        this.elements.resetBtn.disabled = false;
    }

    /**
     * Handle pause button click
     */
    handlePause() {
        const currentState = this.timerController.getState();
        
        if (currentState.isPaused) {
            // Resume
            this.timerController.resume();
            this.elements.pauseBtn.textContent = 'Pause';
        } else {
            // Pause
            this.timerController.pause();
            this.elements.pauseBtn.textContent = 'Resume';
        }
    }

    /**
     * Handle reset button click
     */
    handleReset() {
        this.timerController.reset();
        
        // Update button states
        this.elements.startBtn.disabled = false;
        this.elements.pauseBtn.disabled = true;
        this.elements.pauseBtn.textContent = 'Pause';
        this.elements.resetBtn.disabled = true;
    }

    /**
     * Handle timer updates (called every second)
     * @param {Object} state - Current timer state
     */
    handleTimerUpdate(state) {
        this.updateTimerDisplay(state);
        this.updateSessionIndicator(state);
        this.updateContainerClass(state);
    }

    /**
     * Handle session completion
     * @param {string} completedType - Type of session that was completed
     * @param {string} nextType - Type of next session
     */
    handleSessionComplete(completedType, nextType) {
        // Update pomodoro count if work session completed
        if (completedType === SessionType.WORK) {
            this.updatePomodoroCount();
        }

        // Reset button states for next session
        this.elements.startBtn.disabled = false;
        this.elements.pauseBtn.disabled = true;
        this.elements.pauseBtn.textContent = 'Pause';
        this.elements.resetBtn.disabled = true;

        // Update display for next session type
        const state = this.timerController.getState();
        this.updateSessionIndicator(state);
        this.updateTimerDisplay(state);
    }

    /**
     * Update timer display
     * @param {Object} state - Current timer state
     */
    updateTimerDisplay(state) {
        this.elements.timer.textContent = state.formattedTime;
    }

    /**
     * Update session type indicator
     * @param {Object} state - Current timer state
     */
    updateSessionIndicator(state) {
        const sessionTypeElement = this.elements.sessionType;
        
        if (state.sessionType === SessionType.WORK) {
            sessionTypeElement.textContent = 'Work Session';
            sessionTypeElement.className = 'session-type work';
        } else {
            sessionTypeElement.textContent = 'Break Time';
            sessionTypeElement.className = 'session-type break';
        }
    }

    /**
     * Update container class based on state (for animations)
     * @param {Object} state - Current timer state
     */
    updateContainerClass(state) {
        if (state.isPaused) {
            this.elements.container.classList.add('paused');
        } else {
            this.elements.container.classList.remove('paused');
        }
    }

    /**
     * Update pomodoro count display
     */
    updatePomodoroCount() {
        const count = this.sessionTracker.getTodayCount();
        this.elements.pomodoroCount.textContent = count;
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.pomodoroApp = new PomodoroApp();
    console.log('🍅 Pomodoro Timer initialized successfully!');
});
