import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface AppSettings {
  imageQuality: number;
  saveToCameraRoll: boolean;
  includeLocationData: boolean;
  uploadOnCellular: boolean;
  maxRetryAttempts: number;
  autoDeleteAfterUpload: boolean;
}

interface SettingsState extends AppSettings {
  updateSettings: (updates: Partial<AppSettings>) => void;
  resetSettings: () => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  imageQuality: 0.8,
  saveToCameraRoll: false,
  includeLocationData: true,
  uploadOnCellular: false,
  maxRetryAttempts: 3,
  autoDeleteAfterUpload: true,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,

      updateSettings: (updates) => set((state) => ({ ...state, ...updates })),

      resetSettings: () => set(DEFAULT_SETTINGS),
    }),
    {
      name: 'snaproute-settings',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
