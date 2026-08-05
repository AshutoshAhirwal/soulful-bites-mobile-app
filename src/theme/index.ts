// Brand tokens pulled directly from the web app's :root in style.css — do not
// invent new colors/fonts here. If the web brand changes, update both places.
export const colors = {
  cream: '#fdf6ee',
  warmWhite: '#fff8f2',
  chocLight: '#c9936a',
  chocMid: '#8b5e3c',
  chocDark: '#4a2c1a',
  gold: '#c9993a',
  textDark: '#2e1a0e',
  textMid: '#6b4226',
  textLight: '#a07050',
  border: 'rgba(74,44,26,0.13)',
  white: '#ffffff',
  danger: '#b3413a',
  success: '#5c7a52',
};

export const fonts = {
  // Loaded via @expo-google-fonts/* in App.tsx — these are the family names
  // those packages register under.
  serifLight: 'CormorantGaramond_400Regular',
  serifMedium: 'CormorantGaramond_500Medium',
  serifSemibold: 'CormorantGaramond_600SemiBold',
  serifItalic: 'CormorantGaramond_500Medium_Italic',
  sans: 'Outfit_400Regular',
  sansMedium: 'Outfit_500Medium',
  sansSemibold: 'Outfit_600SemiBold',
  sansBold: 'Outfit_700Bold',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 20,
  xl: 28,
  xxl: 40,
};

export const radii = {
  sm: 8,
  md: 14,
  lg: 20,
  pill: 999,
};

export const type = {
  display: { fontFamily: fonts.serifLight, fontSize: 40, lineHeight: 44, color: colors.textDark },
  h1: { fontFamily: fonts.serifMedium, fontSize: 30, lineHeight: 34, color: colors.textDark },
  h2: { fontFamily: fonts.serifMedium, fontSize: 24, lineHeight: 28, color: colors.textDark },
  h3: { fontFamily: fonts.serifSemibold, fontSize: 19, lineHeight: 24, color: colors.textDark },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: colors.textMid },
  bodySmall: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textLight },
  label: { fontFamily: fonts.sansSemibold, fontSize: 11, letterSpacing: 1.4, color: colors.gold, textTransform: 'uppercase' as const },
  button: { fontFamily: fonts.sansSemibold, fontSize: 13, letterSpacing: 1, color: colors.warmWhite, textTransform: 'uppercase' as const },
  price: { fontFamily: fonts.serifSemibold, fontSize: 17, color: colors.chocDark },
};
