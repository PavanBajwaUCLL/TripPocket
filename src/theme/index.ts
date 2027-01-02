// Design tokens taken from the TripPocket Figma file.
export const colors = {
  primary: '#3b3bd9',
  primarySoft: '#ececff',
  primaryBorder: '#aab4f5',
  accent: '#d9480f',
  ink: '#0d1b3e',
  muted: '#5b6779',
  border: '#dde3ec',
  checkbox: '#9aa9b6',
  dashed: '#b8c4cf',
  field: '#f4f6fa',
  danger: '#b42318',
  dangerBorder: '#f1b5b0',
  dangerSoft: '#fdecea',
  white: '#ffffff',
} as const;

export const spacing = {
  hairline: 2,
  tight: 4,
  xs: 6,
  sm: 8,
  snug: 10,
  cozy: 14,
  md: 16,
  ml: 18,
  lg: 24,
  xl: 28,
} as const;

export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extraBold: 'PlusJakartaSans_800ExtraBold',
} as const;
