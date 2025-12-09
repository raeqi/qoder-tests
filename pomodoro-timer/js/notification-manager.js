/**
 * Notification Manager
 * Handles browser notification permissions and displays
 */

class NotificationManager {
    constructor() {
        this.permissionGranted = false;
        this.checkSupport();
    }

    /**
     * Check if Notification API is supported
     */
    checkSupport() {
        if (!('Notification' in window)) {
            console.warn('This browser does not support desktop notifications');
            return false;
        }

        // Check current permission status
        if (Notification.permission === 'granted') {
            this.permissionGranted = true;
        } else if (Notification.permission === 'denied') {
            console.warn('Notification permission has been denied');
        }

        return true;
    }

    /**
     * Request notification permission from user
     * @returns {Promise<boolean>} True if permission granted
     */
    async requestPermission() {
        if (!('Notification' in window)) {
            return false;
        }

        if (Notification.permission === 'granted') {
            this.permissionGranted = true;
            return true;
        }

        if (Notification.permission !== 'denied') {
            try {
                const permission = await Notification.requestPermission();
                this.permissionGranted = permission === 'granted';
                return this.permissionGranted;
            } catch (error) {
                console.error('Error requesting notification permission:', error);
                return false;
            }
        }

        return false;
    }

    /**
     * Show work session complete notification
     */
    notifyWorkComplete() {
        this.showNotification(
            'Work Session Complete!',
            'Great job! Time for a 5-minute break.',
            '🎉'
        );
    }

    /**
     * Show break session complete notification
     */
    notifyBreakComplete() {
        this.showNotification(
            'Break Time Over',
            'Ready to start another work session?',
            '💪'
        );
    }

    /**
     * Show a notification with title, body, and icon
     * @param {string} title - Notification title
     * @param {string} body - Notification body text
     * @param {string} icon - Icon emoji or URL
     */
    showNotification(title, body, icon = '🍅') {
        if (!this.permissionGranted) {
            console.log(`Notification (permission not granted): ${title} - ${body}`);
            return;
        }

        try {
            const notification = new Notification(title, {
                body: body,
                icon: this.createIconDataURL(icon),
                badge: this.createIconDataURL('🍅'),
                tag: 'pomodoro-timer',
                requireInteraction: false,
                silent: false
            });

            // Auto-close notification after 10 seconds
            setTimeout(() => {
                notification.close();
            }, 10000);

            // Handle notification click
            notification.onclick = function() {
                window.focus();
                this.close();
            };
        } catch (error) {
            console.error('Error showing notification:', error);
        }
    }

    /**
     * Create a data URL for emoji icon
     * @param {string} emoji - Emoji character
     * @returns {string} Data URL
     */
    createIconDataURL(emoji) {
        // Create a canvas to render emoji as icon
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');
        
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 128, 128);
        ctx.font = '100px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(emoji, 64, 64);
        
        return canvas.toDataURL();
    }

    /**
     * Check if notifications are currently enabled
     * @returns {boolean} True if notifications are enabled
     */
    isEnabled() {
        return this.permissionGranted;
    }
}

export default NotificationManager;
