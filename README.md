# Modern UI Application

A responsive, accessible, and performant frontend UI built with modern web standards.

## Features

### Design System
- **CSS Custom Properties**: Comprehensive design tokens for colors, typography, and spacing
- **Light/Dark Theme**: Automatic theme switching with system preference detection and manual toggle
- **Responsive Design**: Mobile-first approach with breakpoints at 768px (tablet) and 1024px (desktop)

### Components
- **Navigation**: Sticky header with hamburger menu for mobile
- **Buttons**: Multiple variants with hover, active, and loading states
- **Forms**: Comprehensive validation with inline error messages
- **Cards**: Interactive cards with hover effects
- **Loading States**: Skeleton screens and spinners

### Accessibility (WCAG 2.1 AA)
- Semantic HTML5 elements
- ARIA labels and roles
- Keyboard navigation support
- Focus indicators
- Screen reader friendly
- Color contrast compliant
- Respects `prefers-reduced-motion`

### Performance Optimizations
- Lazy loading for images
- Intersection Observer for scroll animations
- RequestAnimationFrame for smooth animations
- CSS containment for better rendering
- Minimal JavaScript bundle

## File Structure

```
.
├── index.html              # Main HTML file
├── styles/
│   ├── design-system.css   # Design tokens and variables
│   ├── layout.css          # Layout and grid system
│   ├── components.css      # UI components
│   └── utilities.css       # Utility classes
├── scripts/
│   ├── theme.js            # Theme switching
│   ├── navigation.js       # Navigation menu
│   ├── form-validation.js  # Form validation
│   └── animations.js       # Animations and interactions
└── README.md
```

## Usage

### Opening the Application
Simply open `index.html` in a modern web browser. No build process required.

### Browser Support
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Opera 76+

### Theme Switching
Click the theme toggle button (🌙/☀️) in the header to switch between light and dark modes. The preference is saved in localStorage.

### Form Validation
The contact form includes:
- Required field validation
- Email format validation
- Real-time inline error messages
- Loading state on submission

### Navigation
- **Desktop**: Full horizontal menu
- **Mobile**: Hamburger menu with slide-in navigation
- **Keyboard**: Tab navigation with visible focus indicators
- **Smooth Scroll**: Anchor links scroll smoothly to sections

## Customization

### Colors
Edit CSS variables in `styles/design-system.css`:
```css
:root {
  --color-primary-600: #2196f3;
  --color-secondary-600: #9c27b0;
  /* ... more colors */
}
```

### Typography
Adjust font settings:
```css
:root {
  --font-family-base: -apple-system, BlinkMacSystemFont, 'Segoe UI', ...;
  --font-size-base: 1rem;
  --line-height-normal: 1.5;
}
```

### Spacing
Modify spacing scale:
```css
:root {
  --spacing-4: 1rem;
  --spacing-6: 1.5rem;
  /* ... */
}
```

## Accessibility Features

- All interactive elements are keyboard accessible
- Proper focus management and visual indicators
- ARIA labels for screen readers
- Semantic HTML structure
- High contrast color ratios (4.5:1 for text)
- Responsive to `prefers-reduced-motion`
- Skip links for navigation

## Performance

- **First Contentful Paint**: Optimized with critical CSS inline (if needed)
- **Largest Contentful Paint**: Images lazy-loaded
- **Cumulative Layout Shift**: Reserved space for dynamic content
- **First Input Delay**: Minimal JavaScript blocking

## Testing

### Manual Testing Checklist
- [ ] Test on mobile, tablet, and desktop viewports
- [ ] Verify keyboard navigation works
- [ ] Check theme toggle functionality
- [ ] Test form validation
- [ ] Verify smooth scrolling
- [ ] Test with screen reader
- [ ] Check color contrast
- [ ] Verify responsive images

### Browser Testing
Test across different browsers and devices to ensure compatibility.

## Development Notes

### Adding New Components
1. Add HTML structure to `index.html`
2. Add styles to `styles/components.css`
3. Add JavaScript functionality if needed
4. Test accessibility and responsiveness

### Extending the Theme
To add more theme variants, extend the CSS variables and update `theme.js`.

## License

This project is open source and available for use and modification.

## Credits

Built with modern web standards following best practices for:
- Accessibility (WCAG 2.1)
- Performance (Web Vitals)
- SEO (Semantic HTML)
- User Experience (Progressive Enhancement)
