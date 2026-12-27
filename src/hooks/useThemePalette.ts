import { useColorScheme } from 'react-native';
import { darkPalette, lightPalette, type ThemePalette } from '@/theme/colors';

export function useThemePalette(): { colors: ThemePalette; isDark: boolean } {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  return { colors: isDark ? darkPalette : lightPalette, isDark };
}
