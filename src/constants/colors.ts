import { ColorSchemeName } from 'react-native';

export const DESTINATION_COLORS = [
  '#3A86FF',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#8B5CF6',
  '#EC4899',
  '#06B6D4',
  '#F97316',
] as const;

export type DestinationColor = (typeof DESTINATION_COLORS)[number];

export interface ColorTheme {
  background: string;
  surface: string;
  primary: string;
  text: string;
  textSecondary: string;
  success: string;
  error: string;
  warning: string;
  border: string;
  overlay: string;
}

const light: ColorTheme = {
  background: '#FFFFFF',
  surface: '#F5F5F7',
  primary: '#3A86FF',
  text: '#1A1A2E',
  textSecondary: '#6B7280',
  success: '#10B981',
  error: '#EF4444',
  warning: '#F59E0B',
  border: '#E5E7EB',
  overlay: 'rgba(0,0,0,0.4)',
};

const dark: ColorTheme = {
  background: '#1A1A2E',
  surface: '#24243E',
  primary: '#5FA8FF',
  text: '#F5F5F7',
  textSecondary: '#9CA3AF',
  success: '#34D399',
  error: '#F87171',
  warning: '#FBBF24',
  border: '#374151',
  overlay: 'rgba(0,0,0,0.6)',
};

export function getColors(scheme: ColorSchemeName): ColorTheme {
  return scheme === 'dark' ? dark : light;
}

export { light as lightColors, dark as darkColors };
