import React, { useRef, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  Text,
  Pressable,
  useColorScheme,
} from 'react-native';
import {
  CameraView,
  CameraType,
  FlashMode,
  useCameraPermissions,
} from 'expo-camera';
import * as FileSystem from 'expo-file-system/legacy';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CaptureButton } from '../components/CaptureButton';
import { DestinationPicker } from '../components/DestinationPicker';
import { Toast, ToastType } from '../components/Toast';
import { saveToAlbum } from '../services/local-save';
import { useDestinationStore } from '../store/destinations';
import { useSettingsStore } from '../store/settings';
import { getColors } from '../constants/colors';
import { SPACING, BOTTOM_BAR_HEIGHT } from '../constants/layout';
import { Destination } from '../types/destination';
import type { TabParamList } from '../navigation/RootNavigator';

const FLASH_MODES: FlashMode[] = ['off', 'on', 'auto'];
const FLASH_ICONS: Record<FlashMode, string> = {
  off: '⚡̸',
  on: '⚡',
  auto: '⚡A',
};

export function CameraScreen() {
  const scheme = useColorScheme();
  const colors = getColors(scheme);
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<BottomTabNavigationProp<TabParamList>>();
  const cameraRef = useRef<CameraView>(null);

  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [flashMode, setFlashMode] = useState<FlashMode>('off');
  const [isCapturing, setIsCapturing] = useState(false);
  const [toast, setToast] = useState<{
    visible: boolean;
    message: string;
    type: ToastType;
  }>({ visible: false, message: '', type: 'saved' });

  const destinations = useDestinationStore((s) => s.destinations);
  const activeDestinationId = useDestinationStore((s) => s.activeDestinationId);
  const setActiveDestination = useDestinationStore((s) => s.setActiveDestination);
  const getActiveDestination = useDestinationStore((s) => s.getActiveDestination);
  const imageQuality = useSettingsStore((s) => s.imageQuality);

  const showToast = useCallback(
    (message: string, type: ToastType = 'saved') => {
      setToast({ visible: true, message, type });
    },
    []
  );

  const handleCapture = useCallback(async () => {
    if (!cameraRef.current || isCapturing) return;

    const activeDestination = getActiveDestination();
    if (!activeDestination) {
      showToast('No destination selected', 'error');
      return;
    }

    setIsCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: imageQuality,
        exif: false,
      });

      if (!photo) throw new Error('Failed to capture photo');

      const stagingUri = `${FileSystem.cacheDirectory}snaproute_${Date.now()}.jpg`;
      await FileSystem.copyAsync({ from: photo.uri, to: stagingUri });

      if (activeDestination.type === 'local') {
        const albumName = activeDestination.local?.albumName ?? activeDestination.name;
        await saveToAlbum(stagingUri, albumName);
        showToast(`Saved to ${activeDestination.name}`, 'saved');
      } else {
        showToast(`Queued for ${activeDestination.name}`, 'queued');
      }
    } catch (error) {
      console.error('[CameraScreen] Capture failed:', error);
      showToast('Capture failed. Please try again.', 'error');
    } finally {
      setIsCapturing(false);
    }
  }, [isCapturing, getActiveDestination, imageQuality, showToast]);

  const handleSelectDestination = useCallback(
    (destination: Destination) => {
      setActiveDestination(destination.id);
    },
    [setActiveDestination]
  );

  const handleAddDestination = useCallback(() => {
    navigation.navigate('Destinations');
  }, [navigation]);

  const cycleFlash = useCallback(() => {
    setFlashMode((prev) => {
      const idx = FLASH_MODES.indexOf(prev);
      return FLASH_MODES[(idx + 1) % FLASH_MODES.length];
    });
  }, []);

  if (!permission) {
    return <View style={[styles.container, { backgroundColor: colors.background }]} />;
  }

  if (!permission.granted) {
    return (
      <View
        style={[
          styles.permissionContainer,
          { backgroundColor: colors.background, paddingTop: insets.top },
        ]}
      >
        <Text style={[styles.permissionText, { color: colors.text }]}>
          Camera access is required to take photos.
        </Text>
        <Pressable
          onPress={requestPermission}
          style={[styles.permissionButton, { backgroundColor: colors.primary }]}
        >
          <Text style={styles.permissionButtonText}>Allow Camera Access</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing={facing}
        flash={flashMode}
      />

      <View
        style={[
          styles.destinationPickerOverlay,
          { paddingTop: insets.top + SPACING.sm },
        ]}
      >
        <DestinationPicker
          destinations={destinations}
          activeDestinationId={activeDestinationId}
          onSelect={handleSelectDestination}
          onAddPress={handleAddDestination}
        />
      </View>

      <View
        style={[
          styles.bottomBar,
          { paddingBottom: insets.bottom + SPACING.md, height: BOTTOM_BAR_HEIGHT + insets.bottom },
        ]}
      >
        <Pressable
          onPress={() =>
            setFacing((f) => (f === 'back' ? 'front' : 'back'))
          }
          style={styles.iconButton}
          accessibilityLabel="Flip camera"
          accessibilityRole="button"
        >
          <Text style={styles.iconText}>🔄</Text>
        </Pressable>

        <CaptureButton
          onCapture={handleCapture}
          isCapturing={isCapturing}
          disabled={destinations.length === 0}
        />

        <Pressable
          onPress={cycleFlash}
          style={styles.iconButton}
          accessibilityLabel={`Flash: ${flashMode}`}
          accessibilityRole="button"
        >
          <Text style={styles.iconText}>{FLASH_ICONS[flashMode]}</Text>
        </Pressable>
      </View>

      <View style={[styles.toastContainer, { bottom: BOTTOM_BAR_HEIGHT + insets.bottom + SPACING.md }]}>
        <Toast
          visible={toast.visible}
          message={toast.message}
          type={toast.type}
          onHide={() => setToast((t) => ({ ...t, visible: false }))}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    gap: 16,
  },
  permissionText: {
    fontSize: 18,
    textAlign: 'center',
    lineHeight: 26,
  },
  permissionButton: {
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 12,
  },
  permissionButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  destinationPickerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingTop: SPACING.md,
  },
  iconButton: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 24,
  },
  toastContainer: {
    position: 'absolute',
    left: SPACING.lg,
    right: SPACING.lg,
    alignItems: 'center',
  },
});
