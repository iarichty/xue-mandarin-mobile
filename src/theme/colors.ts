export interface ThemePalette {
  bg: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryText: string;
  danger: string;
  success: string;
}

export const lightPalette: ThemePalette = {
  bg: '#F2F2F7',
  surface: '#FFFFFF',
  surfaceMuted: '#E5E5EA',
  border: '#D1D1D6',
  text: '#1C1C1E',
  textMuted: '#6E6E73',
  primary: '#D92D20',
  primaryText: '#FFFFFF',
  danger: '#DC2626',
  success: '#16A34A',
};

export const darkPalette: ThemePalette = {
  bg: '#000000',
  surface: '#1C1C1E',
  surfaceMuted: '#2C2C2E',
  border: '#3A3A3C',
  text: '#F2F2F7',
  textMuted: '#98989D',
  primary: '#EF4444',
  primaryText: '#FFFFFF',
  danger: '#F87171',
  success: '#4ADE80',
};
