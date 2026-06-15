import * as FileSystem from 'expo-file-system';

export function getMimeType(uri: string): string {
  const ext = uri.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'heic':
      return 'image/heic';
    case 'heif':
      return 'image/heif';
    default:
      return 'image/jpeg';
  }
}

export function getFileName(uri: string): string {
  return uri.split('/').pop() ?? `photo_${Date.now()}.jpg`;
}

export async function getFileSize(uri: string): Promise<number> {
  const info = await FileSystem.getInfoAsync(uri, { size: true });
  if (!info.exists) return 0;
  return 'size' in info ? info.size : 0;
}

export function buildStagingUri(): string {
  return `${FileSystem.cacheDirectory}snaproute_${Date.now()}.jpg`;
}
