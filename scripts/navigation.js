/**
 * Navigation Manager
 * Handles responsive navigation menu with hamburger toggle
 */

(function() {
  'use strict';

  class NavigationManager {
    constructor() {
      this.navToggle = document.querySelector('.nav-toggle');
      this.navMenu = document.querySelector('.nav-menu');
      this.navLinks = document.querySelectorAll('.nav-link');
      this.header = document.querySelector('.header');
      
      this.isMenuOpen = false;
      this.init();
    }

    init() {
      this.attachEventListeners();
      this.setupSmoothScrolling();
      this.setupScrollEffects();
    }

    attachEventListeners() {
      // Toggle menu on button click
      if (this.navToggle) {
        this.navToggle.addEventListener('click', () => {
          this.toggleMenu();
        });

        // Keyboard support
        this.navToggle.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.toggleMenu();
          }
        });
      }

      // Close menu when clicking nav links
      this.navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
          if (this.isMenuOpen) {
            this.closeMenu();
          }
        });
      });

      // Close menu when clicking outside
      document.addEventListener('click', (e) => {
        if (this.isMenuOpen && 
            !this.navMenu.contains(e.target) && 
            !this.navToggle.contains(e.target)) {
          this.closeMenu();
        }
      });

      // Handle escape key
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.isMenuOpen) {
          this.closeMenu();
          this.navToggle?.focus();
        }
      });

      // Handle window resize
      let resizeTimer;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          // Close mobile menu on resize to desktop
          if (window.innerWidth >= 768 && this.isMenuOpen) {
            this.closeMenu();
          }
        }, 250);
      });
    }

    toggleMenu() {
      if (this.isMenuOpen) {
        this.closeMenu();
      } else {
        this.openMenu();
      }
    }

    openMenu() {
      this.isMenuOpen = true;
      this.navMenu?.classList.add('active');
      this.navToggle?.setAttribute('aria-expanded', 'true');
      
      // Prevent body scroll on mobile when menu is open
      if (window.innerWidth < 768) {
        document.body.style.overflow = 'hidden';
      }

      // Focus first menu item for accessibility
      const firstLink = this.navMenu?.querySelector('.nav-link');
      setTimeout(() => firstLink?.focus(), 100);
    }

    closeMenu() {
      this.isMenuOpen = false;
      this.navMenu?.classList.remove('active');
      this.navToggle?.setAttribute('aria-expanded', 'false');
      
      // Restore body scroll
      document.body.style.overflow = '';
    }

    setupSmoothScrolling() {
      // Smooth scroll for anchor links
      this.navLinks.forEach(link => {
        const href = link.getAttribute('href');
        
        if (href && href.startsWith('#')) {
          link.addEventListener('click', (e) => {
            const targetId = href.substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
              e.preventDefault();
              
              // Calculate offset for sticky header
              const headerHeight = this.header?.offsetHeight || 0;
              const targetPosition = targetElement.offsetTop - headerHeight;
              
              window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
              });

              // Update URL without jumping
              if (history.pushState) {
                history.pushState(null, null, href);
              }

              // Update active link
              this.updateActiveLink(link);
            }
          });
        }
      });
    }

    setupScrollEffects() {
      let lastScroll = 0;
      const scrollThreshold = 100;

      window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;

        // Add shadow to header on scroll
        if (currentScroll > 10) {
          this.header?.classList.add('scrolled');
        } else {
          this.header?.classList.remove('scrolled');
        }

        // Update active section based on scroll position
        this.updateActiveSectionOnScroll();

        lastScroll = currentScroll;
      }, { passive: true });
    }

    updateActiveLink(activeLink) {
      this.navLinks.forEach(link => {
        link.classList.remove('active');
      });
      activeLink.classList.add('active');
    }

    updateActiveSectionOnScroll() {
      const headerHeight = this.header?.offsetHeight || 0;
      const scrollPosition = window.pageYOffset + headerHeight + 100;

      // Find which section is currently in view
      this.navLinks.forEach(link => {
        const href = link.getAttribute('href');
        
        if (href && href.startsWith('#')) {
          const targetId = href.substring(1);
          const section = document.getElementById(targetId);
          
          if (section) {
            const sectionTop = section.offsetTop;
            const sectionBottom = sectionTop + section.offsetHeight;
            
            if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
              this.updateActiveLink(link);
            }
          }
        }
      });
    }

    // Trap focus within mobile menu for accessibility
    trapFocus(element) {
      const focusableElements = element.querySelectorAll(
        'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled])'
      );
      
      const firstFocusable = focusableElements[0];
      const lastFocusable = focusableElements[focusableElements.length - 1];

      element.addEventListener('keydown', (e) => {
        if (e.key !== 'Tab') return;

        if (e.shiftKey) {
          if (document.activeElement === firstFocusable) {
            e.preventDefault();
            lastFocusable.focus();
          }
        } else {
          if (document.activeElement === lastFocusable) {
            e.preventDefault();
            firstFocusable.focus();
          }
        }
      });
    }
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      new NavigationManager();
    });
  } else {
    new NavigationManager();
  }
})();
