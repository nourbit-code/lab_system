export const theme = {
  colors: {
    ink: '#0F172A',
    slate: '#5B6472',
    background: '#F4F6FB',
    surface: '#F8FAFC',
    card: '#FFFFFF',
    accent: '#0B6E4F',
    accentSoft: '#E0F5F0',
    warning: '#B45309',
    danger: '#B91C1C',
    border: '#E6EAF0',
  },
  radius: {
    sm: 10,
    md: 16,
    lg: 24,
  },
  spacing: {
    xs: 6,
    sm: 10,
    md: 16,
    lg: 24,
    xl: 32,
  },
  font: {
    heading: 'SpaceMono',
    body: 'SpaceMono',
  },
};

export type Theme = typeof theme;
