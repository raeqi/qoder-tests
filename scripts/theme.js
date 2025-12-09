/**
 * Theme Switcher
 * Handles light/dark theme toggle with localStorage persistence
 */

(function() {
  'use strict';

  const THEME_KEY = 'preferred-theme';
  const THEME_DARK = 'dark';
  const THEME_LIGHT = 'light';

  class ThemeManager {
    constructor() {
      this.themeToggleBtn = document.querySelector('.theme-toggle');
      this.themeIcon = document.querySelector('.theme-icon');
      this.init();
    }

    init() {
      // Load saved theme or use system preference
      const savedTheme = this.getSavedTheme();
      const systemTheme = this.getSystemTheme();
      const initialTheme = savedTheme || systemTheme;
      
      this.setTheme(initialTheme, false);
      this.attachEventListeners();
      this.watchSystemTheme();
    }

    attachEventListeners() {
      if (this.themeToggleBtn) {
        this.themeToggleBtn.addEventListener('click', () => {
          this.toggleTheme();
        });

        // Keyboard accessibility
        this.themeToggleBtn.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.toggleTheme();
          }
        });
      }
    }

    toggleTheme() {
      const currentTheme = this.getCurrentTheme();
      const newTheme = currentTheme === THEME_DARK ? THEME_LIGHT : THEME_DARK;
      this.setTheme(newTheme, true);
    }

    setTheme(theme, save = true) {
      const root = document.documentElement;
      
      if (theme === THEME_DARK) {
        root.setAttribute('data-theme', THEME_DARK);
        this.updateIcon('☀️');
        this.themeToggleBtn?.setAttribute('aria-label', 'Switch to light mode');
      } else {
        root.removeAttribute('data-theme');
        this.updateIcon('🌙');
        this.themeToggleBtn?.setAttribute('aria-label', 'Switch to dark mode');
      }

      if (save) {
        this.saveTheme(theme);
      }

      // Dispatch custom event for other components
      window.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }));
    }

    updateIcon(icon) {
      if (this.themeIcon) {
        this.themeIcon.textContent = icon;
      }
    }

    getCurrentTheme() {
      return document.documentElement.getAttribute('data-theme') === THEME_DARK 
        ? THEME_DARK 
        : THEME_LIGHT;
    }

    getSavedTheme() {
      try {
        return localStorage.getItem(THEME_KEY);
      } catch (e) {
        console.warn('localStorage not available:', e);
        return null;
      }
    }

    saveTheme(theme) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (e) {
        console.warn('Could not save theme preference:', e);
      }
    }

    getSystemTheme() {
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return THEME_DARK;
      }
      return THEME_LIGHT;
    }

    watchSystemTheme() {
      if (window.matchMedia) {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        
        // Modern API
        if (mediaQuery.addEventListener) {
          mediaQuery.addEventListener('change', (e) => {
            // Only auto-switch if user hasn't manually set a preference
            if (!this.getSavedTheme()) {
              this.setTheme(e.matches ? THEME_DARK : THEME_LIGHT, false);
            }
          });
        } 
        // Fallback for older browsers
        else if (mediaQuery.addListener) {
          mediaQuery.addListener((e) => {
            if (!this.getSavedTheme()) {
              this.setTheme(e.matches ? THEME_DARK : THEME_LIGHT, false);
            }
          });
        }
      }
    }
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      new ThemeManager();
    });
  } else {
    new ThemeManager();
  }
})();
