// Stub — full implementation in Phase 2
export function useUploadQueue() {
  return {
    queue: [] as import('../types/upload').UploadQueueItem[],
    pendingCount: 0,
    failedCount: 0,
  };
}
