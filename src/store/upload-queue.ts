// Stub — full implementation in Phase 2
import { create } from 'zustand';
import { UploadQueueItem } from '../types/upload';

interface UploadQueueState {
  queue: UploadQueueItem[];
}

export const useUploadQueueStore = create<UploadQueueState>()(() => ({
  queue: [],
}));
