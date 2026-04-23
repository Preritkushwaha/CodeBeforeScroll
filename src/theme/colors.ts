/**
 * CodeBeforeScroll - Color Palette
 * A premium dark theme with vibrant accent gradients
 */

export const Colors = {
  // Primary palette
  primary: '#6C63FF',        // Indigo/Purple accent
  primaryLight: '#8B83FF',
  primaryDark: '#4A42DB',

  // Secondary palette
  secondary: '#00D9FF',      // Cyan accent
  secondaryLight: '#5CE5FF',
  secondaryDark: '#00A8C6',

  // Success / Unlock
  success: '#00E676',
  successDark: '#00C853',

  // Warning / Timer
  warning: '#FFD740',
  warningDark: '#FFC400',

  // Danger / Locked
  danger: '#FF5252',
  dangerDark: '#D32F2F',

  // Background layers (dark mode)
  background: '#0A0A1A',
  surface: '#12122A',
  surfaceLight: '#1A1A3E',
  surfaceElevated: '#222252',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#B0B0CC',
  textMuted: '#6B6B8D',

  // Borders
  border: '#2A2A4A',
  borderLight: '#3A3A5A',

  // Gradients (as arrays for LinearGradient)
  gradientPrimary: ['#6C63FF', '#00D9FF'],
  gradientDanger: ['#FF5252', '#FF7B7B'],
  gradientSuccess: ['#00E676', '#00D9FF'],
  gradientSurface: ['#12122A', '#1A1A3E'],
};

export const Shadows = {
  small: {
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  medium: {
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  large: {
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 10,
  },
};
