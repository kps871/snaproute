import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Destination } from '../types/destination';
import { DESTINATION_COLORS } from '../constants/colors';

interface DestinationsState {
  destinations: Destination[];
  activeDestinationId: string | null;
  addDestination: (destination: Destination) => void;
  updateDestination: (id: string, updates: Partial<Destination>) => void;
  removeDestination: (id: string) => void;
  setActiveDestination: (id: string) => void;
  getActiveDestination: () => Destination | null;
  getDefaultDestination: () => Destination | null;
}

export const useDestinationStore = create<DestinationsState>()(
  persist(
    (set, get) => ({
      destinations: [],
      activeDestinationId: null,

      addDestination: (destination) =>
        set((state) => {
          const destinations = destination.isDefault
            ? state.destinations.map((d) => ({ ...d, isDefault: false }))
            : state.destinations;
          return {
            destinations: [...destinations, destination],
            activeDestinationId:
              state.activeDestinationId ?? destination.id,
          };
        }),

      updateDestination: (id, updates) =>
        set((state) => ({
          destinations: state.destinations.map((d) => {
            if (d.id !== id) {
              if (updates.isDefault) return { ...d, isDefault: false };
              return d;
            }
            return { ...d, ...updates, updatedAt: new Date().toISOString() };
          }),
        })),

      removeDestination: (id) =>
        set((state) => {
          const remaining = state.destinations.filter((d) => d.id !== id);
          const newActiveId =
            state.activeDestinationId === id
              ? (remaining.find((d) => d.isDefault)?.id ??
                remaining[0]?.id ??
                null)
              : state.activeDestinationId;
          return { destinations: remaining, activeDestinationId: newActiveId };
        }),

      setActiveDestination: (id) => set({ activeDestinationId: id }),

      getActiveDestination: () => {
        const { destinations, activeDestinationId } = get();
        return (
          destinations.find((d) => d.id === activeDestinationId) ??
          destinations.find((d) => d.isDefault) ??
          destinations[0] ??
          null
        );
      },

      getDefaultDestination: () => {
        const { destinations } = get();
        return destinations.find((d) => d.isDefault) ?? destinations[0] ?? null;
      },
    }),
    {
      name: 'snaproute-destinations',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export function getNextDestinationColor(destinations: Destination[]): string {
  const usedColors = new Set(destinations.map((d) => d.color));
  return (
    DESTINATION_COLORS.find((c) => !usedColors.has(c)) ?? DESTINATION_COLORS[0]
  );
}
