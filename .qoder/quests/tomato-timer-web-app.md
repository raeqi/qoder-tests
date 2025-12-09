# Tomato Timer Web Application Design

## Overview

A web-based Pomodoro timer application that helps users manage their work sessions using the Pomodoro Technique. The application provides timed work intervals (25 minutes) and break intervals (5 minutes), with the ability to track daily progress.

## Core Requirements

### Functional Requirements

1. **Timer Functionality**
   - Work session: 25-minute countdown timer
   - Break session: 5-minute countdown timer
   - Automatic transition notification when a session completes

2. **Timer Controls**
   - Start: Begin the current timer session
   - Pause: Temporarily halt the countdown without resetting
   - Resume: Continue from paused state
   - Reset: Return timer to initial state (25:00 or 5:00 depending on mode)

3. **Notification System**
   - Desktop notification when work session completes
   - Desktop notification when break session completes
   - Require user permission for browser notifications

4. **Progress Tracking**
   - Count completed work sessions (Pomodoros) for the current day
   - Display total count prominently in the interface
   - Reset count at midnight (new day)

5. **Data Persistence**
   - Store completed session count in browser localStorage
   - Store the date of last session to detect new day
   - Persist across browser sessions

### Non-Functional Requirements

1. **Usability**
   - Simple, distraction-free interface
   - Clear visual indication of current mode (work/break)
   - Large, readable countdown display

2. **Performance**
   - Accurate timing (tolerance: ±1 second)
   - Minimal resource consumption
   - Responsive UI updates

3. **Compatibility**
   - Modern web browsers (Chrome, Firefox, Safari, Edge)
   - Support for desktop notification API

## System Architecture

### Application Structure

The application follows a single-page architecture with the following logical components:

| Component | Responsibility |
|-----------|---------------|
| Timer Engine | Manages countdown logic, state transitions, and timing accuracy |
| UI Controller | Handles user interactions and updates visual display |
| Notification Manager | Requests permissions and triggers desktop notifications |
| Storage Manager | Handles localStorage operations for persistence |
| Session Tracker | Tracks and counts completed Pomodoros |

### Component Interaction Flow

```mermaid
graph TD
    A[User Interface] -->|Start/Pause/Reset| B[Timer Engine]
    B -->|Timer Tick| A
    B -->|Session Complete| C[Notification Manager]
    B -->|Session Complete| D[Session Tracker]
    C -->|Show Notification| E[Browser Notification API]
    D -->|Update Count| F[Storage Manager]
    F -->|Read/Write| G[localStorage]
    D -->|Count Updated| A
```

## Data Model

### Timer State

| Property | Type | Description |
|----------|------|-------------|
| currentMode | Enum: 'work' \| 'break' | Current timer mode |
| timeRemaining | Integer | Seconds remaining in current session |
| isRunning | Boolean | Whether timer is actively counting down |
| isPaused | Boolean | Whether timer is paused |

### Session Data

| Property | Type | Description |
|----------|------|-------------|
| completedCount | Integer | Number of completed work sessions today |
| lastSessionDate | String (ISO Date) | Date of the last recorded session |

### localStorage Schema

Data stored in browser localStorage:

| Key | Value Type | Example | Description |
|-----|-----------|---------|-------------|
| pomodoro_count | Integer | 5 | Completed Pomodoros for current day |
| pomodoro_date | String | "2025-12-09" | Date when count was last updated |

## Behavioral Specifications

### Timer Operation Flow

```mermaid
stateDiagram-v2
    [*] --> WorkReady: Initialize
    WorkReady --> WorkRunning: Start
    WorkRunning --> WorkPaused: Pause
    WorkPaused --> WorkRunning: Resume
    WorkRunning --> WorkReady: Reset
    WorkPaused --> WorkReady: Reset
    WorkRunning --> WorkComplete: Timer Reaches 0
    WorkComplete --> BreakReady: Auto Transition
    BreakReady --> BreakRunning: Start
    BreakRunning --> BreakPaused: Pause
    BreakPaused --> BreakRunning: Resume
    BreakRunning --> BreakReady: Reset
    BreakPaused --> BreakReady: Reset
    BreakRunning --> BreakComplete: Timer Reaches 0
    BreakComplete --> WorkReady: Auto Transition
```

### User Interaction Scenarios

#### Scenario 1: Complete Work Session

1. User lands on application (timer shows 25:00, mode: Work)
2. User clicks Start button
3. Timer counts down from 25:00 to 0:00
4. When timer reaches 0:00:
   - Desktop notification appears: "Work session complete! Time for a break."
   - Completed count increments by 1
   - Timer automatically switches to Break mode (5:00)
   - UI updates to show break mode

#### Scenario 2: Pause and Resume

1. Timer is running (e.g., 18:32 remaining)
2. User clicks Pause button
3. Timer stops counting, display freezes at 18:32
4. User clicks Resume (or Start) button
5. Timer continues from 18:32

#### Scenario 3: Reset Timer

1. Timer is running or paused (e.g., 12:45 remaining)
2. User clicks Reset button
3. Timer returns to initial state:
   - If in Work mode: resets to 25:00
   - If in Break mode: resets to 5:00
4. Timer stops running

#### Scenario 4: Daily Count Tracking

1. User completes 3 Pomodoros on December 9th
2. Display shows: "3 Pomodoros completed today"
3. Data saved to localStorage: `{pomodoro_count: 3, pomodoro_date: "2025-12-09"}`
4. User returns on December 10th
5. Application detects new day, resets count to 0
6. Display shows: "0 Pomodoros completed today"

### Notification Permission Handling

```mermaid
graph TD
    A[Application Loads] --> B{Notification Permission?}
    B -->|Granted| C[Ready to Send Notifications]
    B -->|Default/Not Set| D[Request Permission on First Timer Start]
    B -->|Denied| E[Show Warning: Notifications Disabled]
    D --> F{User Response}
    F -->|Allow| C
    F -->|Block| E
```

## UI/UX Design Specification

### Layout Structure

The interface should contain the following visual sections:

| Section | Content | Priority |
|---------|---------|----------|
| Header | Application title | Low |
| Mode Indicator | Visual label showing "Work" or "Break" | High |
| Timer Display | Large countdown display (MM:SS) | Critical |
| Control Buttons | Start/Pause, Reset | Critical |
| Progress Display | "X Pomodoros completed today" | Medium |

### Visual State Indicators

| State | Visual Treatment |
|-------|-----------------|
| Work Mode Active | Background: warm/energetic color (e.g., red/orange tones) |
| Break Mode Active | Background: calm/relaxing color (e.g., green/blue tones) |
| Timer Running | Start button changes to Pause button |
| Timer Paused | Pause button changes to Resume/Start button |
| Session Complete | Brief visual feedback (animation/flash) |

### Button States

| Button | Default State | Action | Post-Action State |
|--------|---------------|--------|-------------------|
| Start | Visible when timer is not running | Begins countdown | Changes to Pause |
| Pause | Visible when timer is running | Halts countdown | Changes to Start/Resume |
| Reset | Always visible | Resets to initial time | Timer stops, returns to Start state |

## Technical Considerations

### Timing Accuracy Strategy

To ensure accurate countdown despite JavaScript's single-threaded nature:

- Do not rely solely on interval callbacks for time tracking
- Store session start timestamp when timer begins
- On each update cycle, calculate elapsed time from start timestamp
- Derive remaining time by subtracting elapsed time from total duration
- This approach compensates for callback delays and browser throttling

### localStorage Data Validation

When reading from localStorage on application load:

1. Check if stored date matches current date
2. If dates match: use stored count value
3. If dates differ: reset count to 0, update stored date to current date
4. If no data exists: initialize with count=0 and current date

### Browser Notification API Integration

Required steps for notification functionality:

1. Check notification support: Verify browser supports Notification API
2. Check permission status: Read current permission state
3. Request permission: Prompt user if permission is default/unset
4. Send notification: Create notification object when session completes
5. Handle permission denial: Gracefully degrade (show in-app message instead)

### Edge Cases to Handle

| Scenario | Expected Behavior |
|----------|------------------|
| Browser tab inactive/backgrounded | Timer continues accurately using timestamp-based calculation |
| User closes browser during session | Session progress is lost; count only saved on completion |
| User manually changes system clock | Timer may behave unexpectedly; acceptable limitation |
| localStorage disabled/unavailable | Application functions but count resets on page reload |
| Notification permission denied | Timer works normally, show in-app completion message |
| Multiple tabs open | Each tab operates independently; counts may conflict |

## Data Flow

### Application Initialization

```mermaid
sequenceDiagram
    participant User
    participant App
    participant Storage
    participant NotificationAPI

    User->>App: Opens Application
    App->>Storage: Read localStorage data
    Storage-->>App: Return count and date
    App->>App: Validate date, reset if new day
    App->>NotificationAPI: Check permission status
    NotificationAPI-->>App: Return permission state
    App->>User: Display initial UI (25:00, count)
```

### Timer Execution Cycle

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant Timer
    participant Storage
    participant Notification

    User->>UI: Click Start
    UI->>Timer: Start countdown
    loop Every second
        Timer->>Timer: Calculate time remaining
        Timer->>UI: Update display
    end
    Timer->>Timer: Reach 0:00
    Timer->>Notification: Trigger notification
    Timer->>Storage: Save completed count
    Timer->>UI: Switch mode and update display
```

## Success Criteria

The application will be considered successful when it meets the following criteria:

1. **Functional Completeness**
   - Work timer counts down from 25:00 to 0:00
   - Break timer counts down from 5:00 to 0:00
   - Pause and resume work correctly at any point
   - Reset returns timer to appropriate initial state
   - Desktop notifications appear on session completion

2. **Data Persistence**
   - Completed Pomodoro count persists across browser sessions
   - Count correctly resets on new day
   - No data loss during normal usage

3. **User Experience**
   - Interface clearly indicates current mode (work/break)
   - Timer display is large and readable
   - Controls are intuitive and responsive
   - Visual feedback confirms user actions

4. **Reliability**
   - Timer accuracy within ±2 seconds over 25-minute period
   - No crashes or freezes during normal operation
   - Graceful handling of browser API unavailability

## Future Enhancement Opportunities

Potential features for future iterations (not in current scope):

- Customizable work and break durations
- Sound alerts in addition to desktop notifications
- Long break after every 4 Pomodoros
- Weekly/monthly statistics and trends
- Task list integration
- Settings panel for user preferences
- Export/import session history
- Multiple timer profiles
