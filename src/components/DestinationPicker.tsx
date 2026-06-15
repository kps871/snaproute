import React from 'react';
import {
  ScrollView,
  View,
  Text,
  Pressable,
  StyleSheet,
  useColorScheme,
} from 'react-native';
import { Destination } from '../types/destination';
import { getColors } from '../constants/colors';
import {
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  PILL_HEIGHT,
  BORDER_RADIUS,
  DESTINATION_PICKER_HEIGHT,
} from '../constants/layout';

interface DestinationPickerProps {
  destinations: Destination[];
  activeDestinationId: string | null;
  onSelect: (destination: Destination) => void;
  onAddPress: () => void;
}

export function DestinationPicker({
  destinations,
  activeDestinationId,
  onSelect,
  onAddPress,
}: DestinationPickerProps) {
  const scheme = useColorScheme();
  const colors = getColors(scheme);

  return (
    <View style={[styles.container, { height: DESTINATION_PICKER_HEIGHT }]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {destinations.map((destination) => {
          const isActive = destination.id === activeDestinationId;
          return (
            <Pressable
              key={destination.id}
              onPress={() => onSelect(destination)}
              style={[
                styles.pill,
                {
                  backgroundColor: isActive
                    ? destination.color
                    : colors.surface,
                  borderColor: destination.color,
                },
              ]}
              accessibilityLabel={`Select ${destination.name}`}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
            >
              <View
                style={[
                  styles.colorDot,
                  {
                    backgroundColor: isActive ? colors.background : destination.color,
                  },
                ]}
              />
              <Text
                style={[
                  styles.pillText,
                  {
                    color: isActive ? colors.background : colors.text,
                  },
                ]}
                numberOfLines={1}
              >
                {destination.name}
              </Text>
            </Pressable>
          );
        })}

        <Pressable
          onPress={onAddPress}
          style={[
            styles.pill,
            styles.addPill,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          accessibilityLabel="Add destination"
          accessibilityRole="button"
        >
          <Text style={[styles.pillText, { color: colors.textSecondary }]}>
            +
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    height: PILL_HEIGHT,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.pill,
    borderWidth: 1.5,
    gap: SPACING.xs,
  },
  addPill: {
    paddingHorizontal: SPACING.lg,
  },
  colorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  pillText: {
    fontSize: FONT_SIZE.pill,
    fontWeight: FONT_WEIGHT.medium,
  },
});
