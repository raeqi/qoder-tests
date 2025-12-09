# Pomodoro Timer - Tomato Clock 🍅

A web-based Pomodoro timer application to help manage work sessions using the Pomodoro Technique.

## Features

- ✅ 25-minute work sessions
- ✅ 5-minute break sessions
- ✅ Pause and resume functionality
- ✅ Reset timer
- ✅ Desktop notifications on session completion
- ✅ Track daily completed pomodoros
- ✅ Persistent data storage (localStorage)
- ✅ Responsive design for mobile and desktop
- ✅ Visual session indicators

## How to Use

1. Open `index.html` in a modern web browser
2. Click "Start" to begin a 25-minute work session
3. When prompted, allow notifications for desktop alerts
4. Use "Pause" to temporarily stop the timer
5. Use "Reset" to restart the current session
6. Complete work sessions to increment your daily pomodoro count

## Project Structure

```
pomodoro-timer/
├── index.html                     # Main HTML file
├── style.css                      # Styling and responsive design
├── js/
│   ├── app.js                     # Main application and UI integration
│   ├── timer-controller.js        # Timer logic and state management
│   ├── session-tracker.js         # Session counting and tracking
│   ├── storage-manager.js         # localStorage operations
│   └── notification-manager.js    # Browser notification handling
└── README.md                      # This file
```

## Technical Details

### Architecture

The application follows a modular component-based architecture:

- **Storage Manager**: Handles localStorage operations with 30-day data retention
- **Notification Manager**: Manages browser notification permissions and displays
- **Session Tracker**: Counts and tracks daily completed pomodoros
- **Timer Controller**: Manages countdown logic and session state
- **UI Integration**: Coordinates components and handles user interactions

### Browser Compatibility

Requires a modern browser with support for:
- ES6 Modules
- localStorage API
- Notification API
- CSS Grid and Flexbox

### Data Storage

Session data is stored in localStorage with the key `pomodoro_records`. Records older than 30 days are automatically cleaned up to prevent storage quota issues.

## License

This project is open source and available under the MIT License.
