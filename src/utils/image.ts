// Placeholder — image manipulation utilities for Phase 2+ uploads
// expo-image-manipulator would be added here when needed

export interface ImageProcessingOptions {
  quality?: number;
  maxWidth?: number;
  maxHeight?: number;
}

export async function processImageForUpload(
  uri: string,
  _options: ImageProcessingOptions = {}
): Promise<string> {
  // In Phase 2, this will use expo-image-manipulator to resize/compress
  // For Phase 1, return the uri as-is (local save doesn't need compression)
  return uri;
}
