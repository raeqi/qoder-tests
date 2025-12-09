/**
 * Animations and Micro-interactions
 * Smooth animations and interactive effects
 */

(function() {
  'use strict';

  class AnimationManager {
    constructor() {
      this.init();
    }

    init() {
      this.setupIntersectionObserver();
      this.setupParallaxEffects();
      this.setupHoverEffects();
      this.respectMotionPreferences();
    }

    /**
     * Intersection Observer for scroll animations
     */
    setupIntersectionObserver() {
      // Check if IntersectionObserver is supported
      if (!('IntersectionObserver' in window)) {
        console.warn('IntersectionObserver not supported');
        return;
      }

      const observerOptions = {
        root: null,
        rootMargin: '0px 0px -100px 0px',
        threshold: 0.1
      };

      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-in');
            
            // Optional: Unobserve after animation
            // observer.unobserve(entry.target);
          }
        });
      }, observerOptions);

      // Observe elements with animation classes
      const animatedElements = document.querySelectorAll(
        '.card, .hero-section, .section-title'
      );

      animatedElements.forEach((element, index) => {
        // Add stagger delay
        element.style.setProperty('--animation-delay', `${index * 100}ms`);
        observer.observe(element);
      });
    }

    /**
     * Parallax scrolling effects
     */
    setupParallaxEffects() {
      const parallaxElements = document.querySelectorAll('[data-parallax]');
      
      if (parallaxElements.length === 0) return;

      let ticking = false;

      const updateParallax = () => {
        const scrolled = window.pageYOffset;

        parallaxElements.forEach(element => {
          const speed = parseFloat(element.dataset.parallax) || 0.5;
          const yPos = -(scrolled * speed);
          element.style.transform = `translateY(${yPos}px)`;
        });

        ticking = false;
      };

      window.addEventListener('scroll', () => {
        if (!ticking) {
          window.requestAnimationFrame(updateParallax);
          ticking = true;
        }
      }, { passive: true });
    }

    /**
     * Enhanced hover effects
     */
    setupHoverEffects() {
      // Ripple effect on buttons
      const buttons = document.querySelectorAll('.btn');
      
      buttons.forEach(button => {
        button.addEventListener('click', (e) => {
          this.createRipple(e, button);
        });
      });

      // Magnetic effect on cards (desktop only)
      if (window.innerWidth >= 1024) {
        const cards = document.querySelectorAll('.card');
        
        cards.forEach(card => {
          card.addEventListener('mousemove', (e) => {
            this.magneticEffect(e, card);
          });

          card.addEventListener('mouseleave', () => {
            card.style.transform = '';
          });
        });
      }
    }

    /**
     * Create ripple effect
     */
    createRipple(event, element) {
      const circle = document.createElement('span');
      const diameter = Math.max(element.clientWidth, element.clientHeight);
      const radius = diameter / 2;

      const rect = element.getBoundingClientRect();
      circle.style.width = circle.style.height = `${diameter}px`;
      circle.style.left = `${event.clientX - rect.left - radius}px`;
      circle.style.top = `${event.clientY - rect.top - radius}px`;
      circle.classList.add('ripple');

      const ripple = element.querySelector('.ripple');
      if (ripple) {
        ripple.remove();
      }

      element.appendChild(circle);

      // Remove after animation
      setTimeout(() => circle.remove(), 600);
    }

    /**
     * Magnetic effect for interactive elements
     */
    magneticEffect(event, element) {
      const rect = element.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      const deltaX = (event.clientX - centerX) * 0.1;
      const deltaY = (event.clientY - centerY) * 0.1;

      element.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(1.02)`;
    }

    /**
     * Respect user motion preferences
     */
    respectMotionPreferences() {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

      const handleMotionPreference = (mediaQuery) => {
        if (mediaQuery.matches) {
          document.documentElement.classList.add('reduced-motion');
        } else {
          document.documentElement.classList.remove('reduced-motion');
        }
      };

      // Initial check
      handleMotionPreference(prefersReducedMotion);

      // Listen for changes
      if (prefersReducedMotion.addEventListener) {
        prefersReducedMotion.addEventListener('change', handleMotionPreference);
      }
    }
  }

  /**
   * Lazy Loading for images and iframes
   */
  class LazyLoader {
    constructor() {
      this.init();
    }

    init() {
      if ('loading' in HTMLImageElement.prototype) {
        // Native lazy loading
        const images = document.querySelectorAll('img[data-src]');
        images.forEach(img => {
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
        });
      } else {
        // Fallback to Intersection Observer
        this.observeImages();
      }
    }

    observeImages() {
      const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
            imageObserver.unobserve(img);
          }
        });
      });

      const images = document.querySelectorAll('img[data-src]');
      images.forEach(img => imageObserver.observe(img));
    }
  }

  /**
   * Smooth Scroll Reveal
   */
  class ScrollReveal {
    constructor() {
      this.revealElements = document.querySelectorAll('[data-reveal]');
      this.init();
    }

    init() {
      if (this.revealElements.length === 0) return;

      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const delay = entry.target.dataset.revealDelay || 0;
            
            setTimeout(() => {
              entry.target.classList.add('revealed');
            }, delay);

            observer.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.15
      });

      this.revealElements.forEach(element => {
        observer.observe(element);
      });
    }
  }

  /**
   * Performance-optimized scroll handler
   */
  class ScrollManager {
    constructor() {
      this.ticking = false;
      this.lastScroll = 0;
      this.init();
    }

    init() {
      window.addEventListener('scroll', () => {
        this.lastScroll = window.pageYOffset;

        if (!this.ticking) {
          window.requestAnimationFrame(() => {
            this.handleScroll(this.lastScroll);
            this.ticking = false;
          });

          this.ticking = true;
        }
      }, { passive: true });
    }

    handleScroll(scrollPos) {
      // Add scroll-based classes
      if (scrollPos > 50) {
        document.body.classList.add('scrolled');
      } else {
        document.body.classList.remove('scrolled');
      }

      // Dispatch custom scroll event
      window.dispatchEvent(new CustomEvent('optimizedScroll', {
        detail: { scrollPos }
      }));
    }
  }

  // CSS for animations
  const style = document.createElement('style');
  style.textContent = `
    /* Scroll reveal animations */
    .card {
      opacity: 0;
      transform: translateY(30px);
      transition: opacity 0.6s ease, transform 0.6s ease;
      transition-delay: var(--animation-delay, 0ms);
    }

    .card.animate-in {
      opacity: 1;
      transform: translateY(0);
    }

    /* Ripple effect */
    .btn {
      position: relative;
      overflow: hidden;
    }

    .ripple {
      position: absolute;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.6);
      transform: scale(0);
      animation: ripple-animation 0.6s ease-out;
      pointer-events: none;
    }

    @keyframes ripple-animation {
      to {
        transform: scale(4);
        opacity: 0;
      }
    }

    /* Reduced motion */
    .reduced-motion *,
    .reduced-motion *::before,
    .reduced-motion *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }

    /* Reveal animation */
    [data-reveal] {
      opacity: 0;
      transform: translateY(20px);
      transition: opacity 0.8s ease, transform 0.8s ease;
    }

    [data-reveal].revealed {
      opacity: 1;
      transform: translateY(0);
    }
  `;
  document.head.appendChild(style);

  // Initialize all animation systems
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      new AnimationManager();
      new LazyLoader();
      new ScrollReveal();
      new ScrollManager();
    });
  } else {
    new AnimationManager();
    new LazyLoader();
    new ScrollReveal();
    new ScrollManager();
  }
})();
