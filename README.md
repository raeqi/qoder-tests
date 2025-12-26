# Tomato Timer - Pomodoro Web Application

A simple and elegant Pomodoro timer web application to help you manage your work sessions effectively.

## Features

- ✅ 25-minute work sessions with 5-minute breaks
- ⏸️ Pause and resume functionality
- 🔄 Reset timer at any time
- 🔔 Desktop notifications when sessions complete
- 📊 Track daily completed Pomodoros
- 📝 Integrated todo list to manage your tasks
- ✓ Check off completed tasks
- 🗑️ Delete tasks you no longer need
- 💾 Persistent storage using localStorage
- 🎨 Beautiful gradient UI with mode-based theming

## How to Use

### Running the Application

#### Option 1: Using the Start Script (Recommended)
```bash
./start-server.sh
```
Then open your browser to `http://localhost:8080`

#### Option 2: Direct Browser Access
Simply open `index.html` directly in your web browser (Chrome, Firefox, Safari, or Edge).

#### Option 3: Manual Server
If you have Python installed:
```bash
python3 -m http.server 8080
```

Or with PHP:
```bash
php -S localhost:8080
```

### Using the Timer

1. **Start a Session**: Click the "Start" button to begin a 25-minute work session
2. **Pause**: Click "Pause" to temporarily halt the timer
3. **Resume**: Click "Start" again to continue from where you paused
4. **Reset**: Click "Reset" to return the timer to its initial state
5. **Notifications**: Allow browser notifications when prompted to receive alerts when sessions complete

### Using the Todo List

1. **Add a Task**: Type your task in the input field and click "Add" or press Enter
2. **Complete a Task**: Click the checkbox next to a task to mark it as complete
3. **Delete a Task**: Click the × button to remove a task from the list
4. **Track Progress**: The stats at the bottom show how many tasks remain

### Understanding the Interface

- **Mode Indicator**: Shows whether you're in WORK or BREAK mode
- **Timer Display**: Large countdown showing time remaining (MM:SS)
- **Completed Count**: Shows how many Pomodoros you've completed today
- **Background Color**: Changes based on mode (warm tones for work, cool tones for breaks)

## Technical Details

### File Structure
```
tomato-timer/
├── index.html          # Main HTML structure
├── styles.css          # Styling and animations
├── app.js             # Application logic
├── start-server.sh    # Server startup script
└── README.md          # This file
```

### Architecture

The application is built with vanilla JavaScript using a modular class-based architecture:

- **StorageManager**: Handles localStorage operations for session persistence and todo data
- **NotificationManager**: Manages desktop notification permissions and delivery
- **TodoManager**: Manages todo list operations (add, toggle, delete)
- **TimerEngine**: Core timer logic with timestamp-based accuracy
- **PomodoroApp**: Main application controller coordinating all components

### Key Features Implementation

**Accurate Timing**: Uses timestamp-based calculation instead of relying solely on `setInterval` to ensure accuracy even when the browser tab is inactive.

**Data Persistence**: Automatically saves your daily progress to localStorage and resets the count at midnight.

**Notification Support**: Requests permission for desktop notifications and gracefully degrades if denied.

## Browser Compatibility

- Chrome/Edge (recommended)
- Firefox
- Safari
- Any modern browser supporting:
  - ES6 Classes
  - localStorage API
  - Notification API (optional)

## Session Flow

1. Start with a 25-minute **WORK** session
2. When complete, receive a notification
3. Automatically switch to 5-minute **BREAK** session
4. When break completes, switch back to work session
5. Work session completions are tracked and saved

## Customization

To modify timer durations, edit the values in `app.js`:

```javascript
this.WORK_TIME = 25 * 60; // Change 25 to desired minutes
this.BREAK_TIME = 5 * 60; // Change 5 to desired minutes
```

## Privacy

All data is stored locally in your browser using localStorage. No data is sent to any server.

## License

This project is open source and available for personal and commercial use.

## Tips for Effective Use

- Keep the browser tab open for accurate timing
- Enable notifications for better session awareness
- Take breaks seriously - they're important for productivity
- Track your daily Pomodoros to understand your productivity patterns

Enjoy your focused work sessions! 🍅
