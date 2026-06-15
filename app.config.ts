export default {
  expo: {
    name: 'SnapRoute',
    slug: 'snaproute',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'automatic',
    splash: {
      image: './assets/splash.png',
      resizeMode: 'contain',
      backgroundColor: '#1A1A2E',
    },
    assetBundlePatterns: ['**/*'],
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.snaproute.app',
      buildNumber: '1',
      infoPlist: {
        NSCameraUsageDescription:
          'SnapRoute needs camera access to take photos and route them to your selected destination.',
        NSPhotoLibraryUsageDescription:
          'SnapRoute needs photo library access to save photos to your selected albums.',
        NSPhotoLibraryAddUsageDescription:
          'SnapRoute needs permission to add photos to your photo library albums.',
        NSLocationWhenInUseUsageDescription:
          'SnapRoute can include location data in your photos if you choose.',
        UIBackgroundModes: ['fetch', 'processing'],
      },
    },
    android: {
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#1A1A2E',
      },
      package: 'com.snaproute.app',
      permissions: [
        'CAMERA',
        'READ_EXTERNAL_STORAGE',
        'WRITE_EXTERNAL_STORAGE',
        'READ_MEDIA_IMAGES',
        'ACCESS_FINE_LOCATION',
      ],
    },
    plugins: [
      [
        'expo-camera',
        { cameraPermission: 'SnapRoute needs camera access to take photos.' },
      ],
      [
        'expo-media-library',
        {
          photosPermission: 'SnapRoute needs access to save photos to your albums.',
          savePhotosPermission: 'SnapRoute needs permission to save photos.',
          isAccessMediaLocationEnabled: true,
        },
      ],
      'expo-secure-store',
      'expo-background-fetch',
    ],
  },
};
