// Storage Manager - Handles localStorage operations
class StorageManager {
    constructor() {
        this.STORAGE_KEYS = {
            COUNT: 'pomodoro_count',
            DATE: 'pomodoro_date',
            TODOS: 'pomodoro_todos'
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

    loadTodos() {
        try {
            const todosJson = localStorage.getItem(this.STORAGE_KEYS.TODOS);
            return todosJson ? JSON.parse(todosJson) : [];
        } catch (error) {
            console.error('Error loading todos:', error);
            return [];
        }
    }

    saveTodos(todos) {
        try {
            localStorage.setItem(this.STORAGE_KEYS.TODOS, JSON.stringify(todos));
        } catch (error) {
            console.error('Error saving todos:', error);
        }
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

// Todo Manager - Handles todo list operations
class TodoManager {
    constructor(storage) {
        this.storage = storage;
        this.todos = [];
        this.onUpdate = null; // Callback for UI updates
    }

    loadTodos() {
        this.todos = this.storage.loadTodos();
        this.notifyUpdate();
    }

    addTodo(text) {
        if (!text || text.trim() === '') return;

        const todo = {
            id: Date.now(),
            text: text.trim(),
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.push(todo);
        this.storage.saveTodos(this.todos);
        this.notifyUpdate();
    }

    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.storage.saveTodos(this.todos);
            this.notifyUpdate();
        }
    }

    deleteTodo(id) {
        this.todos = this.todos.filter(t => t.id !== id);
        this.storage.saveTodos(this.todos);
        this.notifyUpdate();
    }

    getTodos() {
        return this.todos;
    }

    getRemainingCount() {
        return this.todos.filter(t => !t.completed).length;
    }

    notifyUpdate() {
        if (this.onUpdate) {
            this.onUpdate(this.todos);
        }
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
        this.todoManager = new TodoManager(this.storage);

        this.completedCount = 0;

        this.initializeUI();
        this.initializeTimer();
        this.initializeTodoList();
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

        // Todo list elements
        this.todoInput = document.getElementById('todoInput');
        this.addTodoBtn = document.getElementById('addTodoBtn');
        this.todoList = document.getElementById('todoList');
        this.todoStats = document.getElementById('todoStats');

        // Attach event listeners
        this.startPauseBtn.addEventListener('click', () => this.handleStartPause());
        this.resetBtn.addEventListener('click', () => this.handleReset());

        // Todo list event listeners
        this.addTodoBtn.addEventListener('click', () => this.handleAddTodo());
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleAddTodo();
            }
        });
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

    initializeTodoList() {
        // Set up todo manager callback
        this.todoManager.onUpdate = (todos) => {
            this.renderTodoList(todos);
        };

        // Load and display initial todos
        this.todoManager.loadTodos();
    }

    handleAddTodo() {
        const text = this.todoInput.value;
        if (text.trim()) {
            this.todoManager.addTodo(text);
            this.todoInput.value = '';
            this.todoInput.focus();
        }
    }

    handleToggleTodo(id) {
        this.todoManager.toggleTodo(id);
    }

    handleDeleteTodo(id) {
        this.todoManager.deleteTodo(id);
    }

    renderTodoList(todos) {
        // Clear the list
        this.todoList.innerHTML = '';

        // Render each todo
        todos.forEach(todo => {
            const li = document.createElement('li');
            li.className = 'todo-item' + (todo.completed ? ' completed' : '');

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'todo-checkbox';
            checkbox.checked = todo.completed;
            checkbox.addEventListener('change', () => this.handleToggleTodo(todo.id));

            const textSpan = document.createElement('span');
            textSpan.className = 'todo-text';
            textSpan.textContent = todo.text;

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'todo-delete';
            deleteBtn.textContent = '×';
            deleteBtn.addEventListener('click', () => this.handleDeleteTodo(todo.id));

            li.appendChild(checkbox);
            li.appendChild(textSpan);
            li.appendChild(deleteBtn);

            this.todoList.appendChild(li);
        });

        // Update stats
        const remainingCount = this.todoManager.getRemainingCount();
        const tasksWord = remainingCount === 1 ? 'task' : 'tasks';
        this.todoStats.textContent = `${remainingCount} ${tasksWord} remaining`;
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const app = new PomodoroApp();
});
