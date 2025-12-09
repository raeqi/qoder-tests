/**
 * Form Validation
 * Client-side form validation with inline error messages
 */

(function() {
  'use strict';

  class FormValidator {
    constructor(formElement) {
      this.form = formElement;
      this.fields = {};
      this.init();
    }

    init() {
      if (!this.form) return;

      this.collectFields();
      this.attachEventListeners();
    }

    collectFields() {
      const inputs = this.form.querySelectorAll('input, textarea, select');
      
      inputs.forEach(input => {
        const name = input.name || input.id;
        if (name) {
          this.fields[name] = {
            element: input,
            rules: this.extractRules(input),
            errorElement: this.getErrorElement(input)
          };
        }
      });
    }

    extractRules(input) {
      const rules = {};
      
      if (input.hasAttribute('required')) {
        rules.required = true;
      }
      
      if (input.type === 'email') {
        rules.email = true;
      }
      
      if (input.minLength > 0) {
        rules.minLength = input.minLength;
      }
      
      if (input.maxLength > 0) {
        rules.maxLength = input.maxLength;
      }
      
      if (input.pattern) {
        rules.pattern = input.pattern;
      }

      return rules;
    }

    getErrorElement(input) {
      const formGroup = input.closest('.form-group');
      return formGroup?.querySelector('.form-error');
    }

    attachEventListeners() {
      // Real-time validation on blur
      Object.values(this.fields).forEach(field => {
        field.element.addEventListener('blur', () => {
          this.validateField(field);
        });

        // Clear error on input
        field.element.addEventListener('input', () => {
          if (field.element.closest('.form-group').classList.contains('error')) {
            this.clearFieldError(field);
          }
        });
      });

      // Form submission
      this.form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleSubmit();
      });

      // Reset form
      this.form.addEventListener('reset', () => {
        setTimeout(() => {
          this.clearAllErrors();
        }, 0);
      });
    }

    validateField(field) {
      const value = field.element.value.trim();
      const rules = field.rules;

      // Required validation
      if (rules.required && !value) {
        this.setFieldError(field, 'We\'d love to hear from you - please fill this in');
        return false;
      }

      // Email validation
      if (rules.email && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          this.setFieldError(field, 'Oops! That doesn\'t look like a valid email');
          return false;
        }
      }

      // Min length validation
      if (rules.minLength && value.length < rules.minLength) {
        this.setFieldError(field, `Just a bit more - we need at least ${rules.minLength} characters`);
        return false;
      }

      // Max length validation
      if (rules.maxLength && value.length > rules.maxLength) {
        this.setFieldError(field, `That\'s a bit too long - please keep it under ${rules.maxLength} characters`);
        return false;
      }

      // Pattern validation
      if (rules.pattern && value) {
        const regex = new RegExp(rules.pattern);
        if (!regex.test(value)) {
          this.setFieldError(field, 'Please check the format - something\'s not quite right');
          return false;
        }
      }

      this.clearFieldError(field);
      return true;
    }

    validateAll() {
      let isValid = true;
      
      Object.values(this.fields).forEach(field => {
        if (!this.validateField(field)) {
          isValid = false;
        }
      });

      return isValid;
    }

    setFieldError(field, message) {
      const formGroup = field.element.closest('.form-group');
      
      if (formGroup) {
        formGroup.classList.add('error');
        formGroup.classList.remove('success');
      }

      if (field.errorElement) {
        field.errorElement.textContent = message;
      }

      field.element.setAttribute('aria-invalid', 'true');
    }

    clearFieldError(field) {
      const formGroup = field.element.closest('.form-group');
      
      if (formGroup) {
        formGroup.classList.remove('error');
        if (field.element.value.trim()) {
          formGroup.classList.add('success');
        }
      }

      if (field.errorElement) {
        field.errorElement.textContent = '';
      }

      field.element.removeAttribute('aria-invalid');
    }

    clearAllErrors() {
      Object.values(this.fields).forEach(field => {
        this.clearFieldError(field);
      });
    }

    async handleSubmit() {
      // Validate all fields
      if (!this.validateAll()) {
        this.showFormMessage('Please take a moment to fix the highlighted issues', 'error');
        
        // Focus first error field
        const firstError = this.form.querySelector('.form-group.error input, .form-group.error textarea');
        firstError?.focus();
        return;
      }

      // Get form data
      const formData = new FormData(this.form);
      const data = Object.fromEntries(formData.entries());

      // Show loading state
      const submitBtn = this.form.querySelector('button[type="submit"]');
      this.setButtonLoading(submitBtn, true);

      try {
        // Simulate API call
        await this.simulateApiCall(data);
        
        this.showFormMessage('Thanks! Your message is on its way to us 🎉', 'success');
        
        // Reset form after success
        setTimeout(() => {
          this.form.reset();
          this.clearAllErrors();
        }, 1500);
        
      } catch (error) {
        this.showFormMessage('Hmm, something went wrong. Mind trying again?', 'error');
      } finally {
        this.setButtonLoading(submitBtn, false);
      }
    }

    simulateApiCall(data) {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          console.log('Form data:', data);
          resolve({ success: true });
        }, 1500);
      });
    }

    setButtonLoading(button, isLoading) {
      if (!button) return;

      if (isLoading) {
        button.classList.add('loading');
        button.disabled = true;
      } else {
        button.classList.remove('loading');
        button.disabled = false;
      }
    }

    showFormMessage(message, type) {
      const messageElement = this.form.querySelector('.form-message');
      
      if (messageElement) {
        messageElement.textContent = message;
        messageElement.className = `form-message ${type} show`;

        // Auto-hide after 5 seconds
        setTimeout(() => {
          messageElement.classList.remove('show');
        }, 5000);
      }
    }
  }

  // Initialize all forms on the page
  function initForms() {
    const forms = document.querySelectorAll('form[id]');
    
    forms.forEach(form => {
      new FormValidator(form);
    });
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initForms);
  } else {
    initForms();
  }
})();
