---
name: Milano Luxury Cosmetics
colors:
  surface: '#fff8f0'
  surface-dim: '#e1d9cc'
  surface-bright: '#fff8f0'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#fbf3e5'
  surface-container: '#f5eddf'
  surface-container-high: '#efe7da'
  surface-container-highest: '#eae1d4'
  on-surface: '#1f1b13'
  on-surface-variant: '#4d4635'
  inverse-surface: '#343027'
  inverse-on-surface: '#f8f0e2'
  outline: '#7f7663'
  outline-variant: '#d0c5af'
  surface-tint: '#735c00'
  primary: '#735c00'
  on-primary: '#ffffff'
  primary-container: '#d4af37'
  on-primary-container: '#554300'
  inverse-primary: '#e9c349'
  secondary: '#6b5c4f'
  on-secondary: '#ffffff'
  secondary-container: '#f4dfce'
  on-secondary-container: '#716155'
  tertiary: '#415ba4'
  on-tertiary: '#ffffff'
  tertiary-container: '#97b0ff'
  on-tertiary-container: '#254188'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffe088'
  primary-fixed-dim: '#e9c349'
  on-primary-fixed: '#241a00'
  on-primary-fixed-variant: '#574500'
  secondary-fixed: '#f4dfce'
  secondary-fixed-dim: '#d7c3b3'
  on-secondary-fixed: '#241910'
  on-secondary-fixed-variant: '#524438'
  tertiary-fixed: '#dbe1ff'
  tertiary-fixed-dim: '#b4c5ff'
  on-tertiary-fixed: '#00174b'
  on-tertiary-fixed-variant: '#27438a'
  background: '#fff8f0'
  on-background: '#1f1b13'
  surface-variant: '#eae1d4'
typography:
  display-lg:
    fontFamily: Playfair Display
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Playfair Display
    fontSize: 36px
    fontWeight: '700'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Playfair Display
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.2'
  headline-sm:
    fontFamily: Playfair Display
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.2'
    letterSpacing: 0.03em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 8px
  container-max: 1280px
  gutter: 24px
  margin-desktop: 64px
  margin-mobile: 20px
  stack-sm: 12px
  stack-md: 24px
  stack-lg: 48px
---

## Brand & Style

The design system is anchored in the concept of "Modern Italian Opulence." It targets a discerning audience seeking high-performance beauty products within a sophisticated digital environment. The brand personality is feminine, confident, and authoritative, striking a balance between heritage luxury and contemporary minimalism.

The visual style follows a **Modern/Minimalist** approach with **Tactile** accents. It prioritizes expansive whitespace and a rigorous grid to allow high-fidelity product photography to serve as the primary visual driver. The interface should feel "breathable," avoiding clutter to evoke the calm, exclusive atmosphere of a high-end atelier. Interactions should be fluid and intentional, mirroring the smooth application of luxury cosmetics.

## Colors

The palette is rooted in a neutral foundation to ensure the cosmetic pigments of the products remain the focal point.

- **Primary (Metallic Gold):** Used sparingly for high-impact accents, such as primary call-to-actions, active navigation states, and brand iconography.
- **Secondary (Soft Nude):** Applied to secondary interactive elements and background washes to add warmth and femininity.
- **Background & Surface:** A tiered approach using pure white for the primary canvas and soft beige for section differentiation and card surfaces.
- **Text:** A deep, off-black is used to maintain high contrast while appearing softer and more premium than pure hex black.

## Typography

This design system utilizes a high-contrast typographic pairing to establish a clear hierarchy. 

**Playfair Display** is reserved for editorial moments, headings, and product titles. Its delicate serifs and variable stroke widths communicate elegance and heritage. For maximum luxury impact, use "Display" styles with tighter letter-spacing.

**Inter** provides a functional, neutral counterpoint for body copy, descriptions, and UI labels. It ensures legibility across all device sizes. All uppercase labels should include slight tracking (letter-spacing) to enhance readability and professional polish.

## Layout & Spacing

The layout utilizes a **Fixed Grid** on desktop and a **Fluid Grid** on mobile.

- **Desktop:** A 12-column grid with a maximum container width of 1280px. Large 64px outer margins create a "frame" effect around the content, heightening the premium feel.
- **Mobile:** A 4-column fluid grid with 20px margins.
- **Vertical Rhythm:** Spacing follows an 8px baseline. Use generous vertical padding (`stack-lg`) between major sections to prevent visual crowding. Product grids should utilize "masonry-lite" or strictly aligned cards with ample gutters to maintain an organized, high-end shop floor aesthetic.

## Elevation & Depth

Depth is conveyed through **Ambient Shadows** and **Tonal Layering**. 

Instead of heavy drop shadows, this design system uses highly diffused, low-opacity shadows (e.g., `0px 4px 20px rgba(26, 26, 26, 0.05)`) to lift cards and modals off the surface. This creates a "floating" effect rather than a "stacked" one. 

Surfaces should primarily rely on color shifts (White to Soft Beige) to indicate hierarchy. Borders, when used, should be ultra-thin (1px) in a light gray or gold, never heavy or dark. Soft background blurs (8px to 12px) may be used on navigation bars to maintain context during scroll.

## Shapes

The shape language is "Soft-Modern." Elements use subtle 4px corner radii to appear approachable without losing the architectural precision of luxury branding. 

- **Interactive Elements:** Buttons and input fields use the base 4px radius.
- **Cards:** Product and category cards use a larger 8px (`rounded-lg`) radius for a more editorial, gentle feel.
- **Icons:** Should be thin-stroke (1.5px) with rounded caps to match the refined nature of the typography.

## Components

### Buttons
- **Primary:** Solid Gold background with white text. Transition to a slightly darker gold on hover.
- **Secondary:** Transparent background with a 1px Gold border.
- **Ghost:** Pure text with a gold underline that expands on hover.

### Input Fields
- Underlined-only or very light-bordered styles. Focus state should highlight the border in Gold with a subtle glow.

### Cards
- Product cards should feature an "Aspect Ratio 4:5" for images. On hover, the image should subtly scale (1.05x) and display a "Quick Buy" button as an overlay.

### Navigation
- A centered logo with thin-weight navigation links. The "Cart" and "Account" icons should be minimalist.

### Chips/Tags
- Used for "New Arrival" or "Limited Edition." Use the Secondary Nude color with `label-sm` typography. Avoid harsh colors like red for "Sale" tags; use a refined gold-tinted tan instead.