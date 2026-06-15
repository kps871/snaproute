export type UploadStatus = 'pending' | 'uploading' | 'completed' | 'failed';

export interface UploadQueueItem {
  id: string;
  localUri: string;
  destinationId: string;
  status: UploadStatus;
  progress: number;
  retryCount: number;
  maxRetries: number;
  error?: string;
  createdAt: string;
  completedAt?: string;
}
