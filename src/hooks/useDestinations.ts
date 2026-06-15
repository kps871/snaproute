import { useCallback } from 'react';
import { useDestinationStore, getNextDestinationColor } from '../store/destinations';
import { Destination, DestinationType, LocalConfig } from '../types/destination';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function useDestinations() {
  const destinations = useDestinationStore((s) => s.destinations);
  const activeDestinationId = useDestinationStore((s) => s.activeDestinationId);
  const addDestination = useDestinationStore((s) => s.addDestination);
  const updateDestination = useDestinationStore((s) => s.updateDestination);
  const removeDestination = useDestinationStore((s) => s.removeDestination);
  const setActiveDestination = useDestinationStore((s) => s.setActiveDestination);
  const getActiveDestination = useDestinationStore((s) => s.getActiveDestination);

  const createLocalDestination = useCallback(
    (name: string, local: LocalConfig, isDefault?: boolean): Destination => {
      const now = new Date().toISOString();
      const destination: Destination = {
        id: generateId(),
        name,
        type: 'local' as DestinationType,
        color: getNextDestinationColor(destinations),
        icon: 'photo',
        isDefault: destinations.length === 0 ? true : (isDefault ?? false),
        createdAt: now,
        updatedAt: now,
        local,
      };
      addDestination(destination);
      return destination;
    },
    [destinations, addDestination]
  );

  return {
    destinations,
    activeDestinationId,
    activeDestination: getActiveDestination(),
    createLocalDestination,
    updateDestination,
    removeDestination,
    setActiveDestination,
  };
}
