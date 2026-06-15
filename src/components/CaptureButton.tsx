import React, { useCallback } from 'react';
import {
  Pressable,
  StyleSheet,
  Animated,
  View,
  ActivityIndicator,
  useColorScheme,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { getColors } from '../constants/colors';
import { CAPTURE_BUTTON_SIZE, CAPTURE_BUTTON_INNER_SIZE } from '../constants/layout';

interface CaptureButtonProps {
  onCapture: () => Promise<void> | void;
  disabled?: boolean;
  isCapturing?: boolean;
}

export function CaptureButton({
  onCapture,
  disabled = false,
  isCapturing = false,
}: CaptureButtonProps) {
  const scheme = useColorScheme();
  const colors = getColors(scheme);
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const handlePress = useCallback(async () => {
    if (disabled || isCapturing) return;

    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.92,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }),
    ]).start();

    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await onCapture();
  }, [disabled, isCapturing, onCapture, scaleAnim]);

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={handlePress}
        disabled={disabled || isCapturing}
        style={[
          styles.outer,
          { borderColor: colors.text },
          (disabled || isCapturing) && styles.disabled,
        ]}
        accessibilityLabel="Take photo"
        accessibilityRole="button"
      >
        <View
          style={[
            styles.inner,
            { backgroundColor: isCapturing ? colors.textSecondary : colors.text },
          ]}
        >
          {isCapturing && (
            <ActivityIndicator color={colors.background} size="small" />
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  outer: {
    width: CAPTURE_BUTTON_SIZE,
    height: CAPTURE_BUTTON_SIZE,
    borderRadius: CAPTURE_BUTTON_SIZE / 2,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inner: {
    width: CAPTURE_BUTTON_INNER_SIZE,
    height: CAPTURE_BUTTON_INNER_SIZE,
    borderRadius: CAPTURE_BUTTON_INNER_SIZE / 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
});
