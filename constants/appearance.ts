export const THEME = {
  DARK: 'dark',
  LIGHT: 'light',
} as const;

export const APPEARANCE = {
  THEME_ATTRIBUTE: 'data-theme',
  STORAGE_KEY: 'colourSchemeAppearance',
  DARK_MEDIA_QUERY: '(prefers-color-scheme: dark)',
} as const;
