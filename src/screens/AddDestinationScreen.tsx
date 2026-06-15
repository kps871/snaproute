import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  Switch,
  StyleSheet,
  Alert,
  useColorScheme,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { useDestinationStore, getNextDestinationColor } from '../store/destinations';
import { getColors, DESTINATION_COLORS } from '../constants/colors';
import {
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
} from '../constants/layout';
import { Destination, DestinationType } from '../types/destination';
import type { DestinationsStackParamList } from '../navigation/RootNavigator';

type NavProp = NativeStackNavigationProp<DestinationsStackParamList, 'AddDestination'>;
type RouteProps = RouteProp<DestinationsStackParamList, 'AddDestination'>;

const TYPE_OPTIONS: { label: string; value: DestinationType }[] = [
  { label: 'Local', value: 'local' },
  { label: 'Google Drive', value: 'google_drive' },
  { label: 'OneDrive', value: 'onedrive' },
];

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function AddDestinationScreen() {
  const scheme = useColorScheme();
  const colors = getColors(scheme);
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RouteProps>();

  const { destinationId } = route.params ?? {};
  const isEditing = destinationId !== undefined;

  const destinations = useDestinationStore((s) => s.destinations);
  const addDestination = useDestinationStore((s) => s.addDestination);
  const updateDestination = useDestinationStore((s) => s.updateDestination);

  const existing = isEditing
    ? destinations.find((d) => d.id === destinationId)
    : undefined;

  const [name, setName] = useState(existing?.name ?? '');
  const [color, setColor] = useState(
    existing?.color ?? getNextDestinationColor(destinations)
  );
  const [type, setType] = useState<DestinationType>(existing?.type ?? 'local');
  const [albumName, setAlbumName] = useState(existing?.local?.albumName ?? '');
  const [isDefault, setIsDefault] = useState(existing?.isDefault ?? false);

  useEffect(() => {
    navigation.setOptions({
      title: isEditing ? 'Edit Destination' : 'Add Destination',
    });
  }, [isEditing, navigation]);

  const handleSave = useCallback(() => {
    const trimmedName = name.trim();
    if (trimmedName.length === 0) {
      Alert.alert('Name Required', 'Please enter a name for this destination.');
      return;
    }

    if (type === 'local' && albumName.trim().length === 0) {
      Alert.alert('Album Name Required', 'Please enter a Photos album name.');
      return;
    }

    if (type !== 'local') {
      Alert.alert(
        'Coming Soon',
        'Cloud destinations will be available in the next update.'
      );
      return;
    }

    const now = new Date().toISOString();

    if (isEditing && destinationId) {
      updateDestination(destinationId, {
        name: trimmedName,
        color,
        type,
        isDefault,
        local: type === 'local' ? { albumName: albumName.trim() || trimmedName } : undefined,
        cloud: undefined,
      });
    } else {
      const destination: Destination = {
        id: generateId(),
        name: trimmedName,
        type,
        color,
        icon: type === 'local' ? 'photo' : 'cloud',
        isDefault: destinations.length === 0 ? true : isDefault,
        createdAt: now,
        updatedAt: now,
        local: type === 'local' ? { albumName: albumName.trim() || trimmedName } : undefined,
      };
      addDestination(destination);
    }

    navigation.goBack();
  }, [
    name,
    albumName,
    color,
    type,
    isDefault,
    isEditing,
    destinationId,
    destinations.length,
    addDestination,
    updateDestination,
    navigation,
  ]);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + SPACING.xl },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>NAME</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. Church A/V, Family Trips"
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.input,
            { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border },
          ]}
          autoCapitalize="words"
          returnKeyType="done"
          maxLength={40}
        />
      </View>

      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>COLOR</Text>
        <View style={styles.colorRow}>
          {DESTINATION_COLORS.map((c) => (
            <Pressable
              key={c}
              onPress={() => setColor(c)}
              style={[
                styles.colorSwatch,
                { backgroundColor: c },
                color === c && styles.colorSwatchSelected,
              ]}
              accessibilityLabel={`Color ${c}`}
              accessibilityRole="radio"
              accessibilityState={{ checked: color === c }}
            />
          ))}
        </View>
      </View>

      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>TYPE</Text>
        <View style={[styles.segmentedControl, { backgroundColor: colors.surface }]}>
          {TYPE_OPTIONS.map((opt) => {
            const isActive = type === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => setType(opt.value)}
                style={[
                  styles.segment,
                  isActive && { backgroundColor: colors.primary },
                ]}
                accessibilityLabel={opt.label}
                accessibilityRole="radio"
                accessibilityState={{ checked: isActive }}
              >
                <Text
                  style={[
                    styles.segmentText,
                    { color: isActive ? '#FFFFFF' : colors.textSecondary },
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {type === 'local' && (
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>
            PHOTOS ALBUM NAME
          </Text>
          <TextInput
            value={albumName}
            onChangeText={setAlbumName}
            placeholder={name.trim() || 'Album name'}
            placeholderTextColor={colors.textSecondary}
            style={[
              styles.input,
              { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border },
            ]}
            returnKeyType="done"
            maxLength={64}
          />
          <Text style={[styles.hint, { color: colors.textSecondary }]}>
            Leave blank to use the destination name
          </Text>
        </View>
      )}

      {type !== 'local' && (
        <View style={[styles.cloudPlaceholder, { backgroundColor: colors.surface }]}>
          <Text style={[styles.cloudPlaceholderText, { color: colors.textSecondary }]}>
            Cloud destinations coming soon. Connect your account in Settings.
          </Text>
        </View>
      )}

      <View style={[styles.toggleRow, { borderTopColor: colors.border }]}>
        <View style={styles.toggleInfo}>
          <Text style={[styles.toggleLabel, { color: colors.text }]}>
            Set as Default
          </Text>
          <Text style={[styles.toggleHint, { color: colors.textSecondary }]}>
            Use this destination when the app opens
          </Text>
        </View>
        <Switch
          value={isDefault}
          onValueChange={setIsDefault}
          trackColor={{ false: colors.border, true: colors.primary }}
        />
      </View>

      <Pressable
        onPress={handleSave}
        style={[styles.saveButton, { backgroundColor: colors.primary }]}
        accessibilityLabel={isEditing ? 'Save changes' : 'Add destination'}
        accessibilityRole="button"
      >
        <Text style={styles.saveButtonText}>
          {isEditing ? 'Save Changes' : 'Add Destination'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: SPACING.md,
    gap: SPACING.lg,
  },
  field: {
    gap: SPACING.sm,
  },
  label: {
    fontSize: FONT_SIZE.caption,
    fontWeight: FONT_WEIGHT.semibold,
    letterSpacing: 0.8,
  },
  input: {
    height: 48,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    fontSize: FONT_SIZE.body,
  },
  hint: {
    fontSize: FONT_SIZE.caption,
  },
  colorRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    flexWrap: 'wrap',
  },
  colorSwatch: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  colorSwatchSelected: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 2,
  },
  segmentedControl: {
    flexDirection: 'row',
    borderRadius: BORDER_RADIUS.md,
    padding: 3,
    gap: 2,
  },
  segment: {
    flex: 1,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    alignItems: 'center',
  },
  segmentText: {
    fontSize: FONT_SIZE.caption,
    fontWeight: FONT_WEIGHT.medium,
  },
  cloudPlaceholder: {
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  cloudPlaceholderText: {
    fontSize: FONT_SIZE.body,
    textAlign: 'center',
    lineHeight: 24,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: SPACING.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: SPACING.md,
  },
  toggleInfo: {
    flex: 1,
    gap: SPACING.xs,
  },
  toggleLabel: {
    fontSize: FONT_SIZE.body,
    fontWeight: FONT_WEIGHT.medium,
  },
  toggleHint: {
    fontSize: FONT_SIZE.caption,
  },
  saveButton: {
    height: 52,
    borderRadius: BORDER_RADIUS.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: FONT_SIZE.body,
    fontWeight: FONT_WEIGHT.semibold,
  },
});
