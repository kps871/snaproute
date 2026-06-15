import { Platform } from 'react-native';

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const FONT_SIZE = {
  title: 28,
  subtitle: 20,
  body: 16,
  caption: 13,
  pill: 14,
} as const;

export const FONT_WEIGHT = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

export const FONT_FAMILY = Platform.select({
  ios: 'System',
  android: 'Roboto',
  default: 'System',
});

export const BORDER_RADIUS = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 20,
  pill: 100,
} as const;

export const CAPTURE_BUTTON_SIZE = 80;
export const CAPTURE_BUTTON_INNER_SIZE = 64;
export const PILL_HEIGHT = 36;
export const BOTTOM_BAR_HEIGHT = 120;
export const DESTINATION_PICKER_HEIGHT = 56;
