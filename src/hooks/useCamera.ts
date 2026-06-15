import { useRef, useState, useCallback } from 'react';
import { CameraView, CameraType, FlashMode, useCameraPermissions } from 'expo-camera';
import * as FileSystem from 'expo-file-system/legacy';

interface UseCameraReturn {
  cameraRef: React.RefObject<CameraView | null>;
  permission: ReturnType<typeof useCameraPermissions>[0];
  requestPermission: ReturnType<typeof useCameraPermissions>[1];
  facing: CameraType;
  flashMode: FlashMode;
  isCapturing: boolean;
  toggleFacing: () => void;
  cycleFlash: () => void;
  capturePhoto: (quality: number) => Promise<string | null>;
}

const FLASH_CYCLE: FlashMode[] = ['off', 'on', 'auto'];

export function useCamera(): UseCameraReturn {
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [flashMode, setFlashMode] = useState<FlashMode>('off');
  const [isCapturing, setIsCapturing] = useState(false);

  const toggleFacing = useCallback(() => {
    setFacing((f) => (f === 'back' ? 'front' : 'back'));
  }, []);

  const cycleFlash = useCallback(() => {
    setFlashMode((prev) => {
      const idx = FLASH_CYCLE.indexOf(prev);
      return FLASH_CYCLE[(idx + 1) % FLASH_CYCLE.length];
    });
  }, []);

  const capturePhoto = useCallback(
    async (quality: number): Promise<string | null> => {
      if (!cameraRef.current || isCapturing) return null;

      setIsCapturing(true);
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality,
          exif: false,
        });

        if (!photo) return null;

        const stagingUri = `${FileSystem.cacheDirectory}snaproute_${Date.now()}.jpg`;
        await FileSystem.copyAsync({ from: photo.uri, to: stagingUri });
        return stagingUri;
      } catch (error) {
        console.error('[useCamera] capturePhoto failed:', error);
        return null;
      } finally {
        setIsCapturing(false);
      }
    },
    [isCapturing]
  );

  return {
    cameraRef,
    permission,
    requestPermission,
    facing,
    flashMode,
    isCapturing,
    toggleFacing,
    cycleFlash,
    capturePhoto,
  };
}
