export const colors = {
  background: '#f6f8fb',
  foreground: '#121a28',
  card: '#ffffff',
  primary: '#2559c7',
  primaryForeground: '#ffffff',
  secondary: '#eef4fd',
  muted: '#edf1f6',
  mutedForeground: '#4b576b',
  border: '#dfe5ee',
  input: '#cbd5e1',
  accent: '#2559c7',
  selected: '#eef4fd',
  success: '#2f6b4c',
  successMuted: '#eaf4ee',
  warning: '#7a5310',
  destructive: '#a8434f',
  destructiveMuted: '#fcf1f2',
  infoMuted: '#eef4fd',
  stageToClean: '#dce8fb',
  stageCleaning: '#f9edd5',
  stageDnd: '#e4ded6',
  stageReady: '#d6ebdd',
  stageInspected: '#ddd6f0',
} as const;

/** Geist is the reference app's product typeface. Keep weights explicit. */
export const Font = {
  regular: 'Geist_400Regular',
  medium: 'Geist_500Medium',
  semibold: 'Geist_600SemiBold',
  bold: 'Geist_700Bold',
} as const;

export const radii = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;
