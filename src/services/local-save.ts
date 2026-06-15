import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system/legacy';

export class PermissionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PermissionError';
  }
}

export async function saveToAlbum(
  fileUri: string,
  albumName: string
): Promise<void> {
  const { status } = await MediaLibrary.requestPermissionsAsync();
  if (status !== 'granted') {
    throw new PermissionError(
      'Photo library permission is required to save photos.'
    );
  }

  try {
    const existingAlbum = await MediaLibrary.getAlbumAsync(albumName);

    if (existingAlbum === null) {
      const asset = await MediaLibrary.createAssetAsync(fileUri);
      await MediaLibrary.createAlbumAsync(albumName, asset, false);
    } else {
      const asset = await MediaLibrary.createAssetAsync(fileUri);
      await MediaLibrary.addAssetsToAlbumAsync([asset], existingAlbum, false);
    }

    await deleteStagingFile(fileUri);
  } catch (error) {
    if (error instanceof PermissionError) throw error;
    console.error('[local-save] saveToAlbum failed:', error);
    throw error;
  }
}

async function deleteStagingFile(fileUri: string): Promise<void> {
  try {
    const info = await FileSystem.getInfoAsync(fileUri);
    if (info.exists) {
      await FileSystem.deleteAsync(fileUri, { idempotent: true });
    }
  } catch (error) {
    console.warn('[local-save] Failed to delete staging file:', error);
  }
}
