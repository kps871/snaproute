import React from 'react';
import { View, Text, Pressable, StyleSheet, useColorScheme } from 'react-native';
import { Destination } from '../types/destination';
import { getColors } from '../constants/colors';
import { SPACING, FONT_SIZE, FONT_WEIGHT, BORDER_RADIUS } from '../constants/layout';

const TYPE_LABELS: Record<string, string> = {
  local: 'Local',
  google_drive: 'Google Drive',
  onedrive: 'OneDrive',
  icloud: 'iCloud',
};

interface DestinationCardProps {
  destination: Destination;
  onPress: () => void;
}

export function DestinationCard({ destination, onPress }: DestinationCardProps) {
  const scheme = useColorScheme();
  const colors = getColors(scheme);

  const subtitle =
    destination.type === 'local'
      ? destination.local?.albumName ?? 'Camera Roll'
      : destination.cloud?.folderPath ?? '';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        { backgroundColor: colors.surface, opacity: pressed ? 0.75 : 1 },
      ]}
      accessibilityLabel={`${destination.name}, ${TYPE_LABELS[destination.type]}`}
      accessibilityRole="button"
    >
      <View
        style={[styles.colorStripe, { backgroundColor: destination.color }]}
      />
      <View style={styles.content}>
        <View style={styles.header}>
          <Text
            style={[styles.name, { color: colors.text }]}
            numberOfLines={1}
          >
            {destination.name}
          </Text>
          {destination.isDefault && (
            <View style={[styles.defaultBadge, { backgroundColor: destination.color }]}>
              <Text style={styles.defaultText}>Default</Text>
            </View>
          )}
        </View>
        <View style={styles.meta}>
          <View style={[styles.typeBadge, { borderColor: colors.border }]}>
            <Text style={[styles.typeText, { color: colors.textSecondary }]}>
              {TYPE_LABELS[destination.type]}
            </Text>
          </View>
          {subtitle !== '' && (
            <Text
              style={[styles.subtitle, { color: colors.textSecondary }]}
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
    marginBottom: SPACING.sm,
  },
  colorStripe: {
    width: 4,
  },
  content: {
    flex: 1,
    padding: SPACING.md,
    gap: SPACING.xs,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  name: {
    fontSize: FONT_SIZE.body,
    fontWeight: FONT_WEIGHT.semibold,
    flex: 1,
  },
  defaultBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.pill,
  },
  defaultText: {
    fontSize: FONT_SIZE.caption,
    fontWeight: FONT_WEIGHT.medium,
    color: '#FFFFFF',
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  typeBadge: {
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
  },
  typeText: {
    fontSize: FONT_SIZE.caption,
    fontWeight: FONT_WEIGHT.medium,
  },
  subtitle: {
    fontSize: FONT_SIZE.caption,
    flex: 1,
  },
});
