import React, { useCallback } from 'react';
import {
  View,
  Text,
  SectionList,
  StyleSheet,
  Pressable,
  Alert,
  useColorScheme,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { DestinationCard } from '../components/DestinationCard';
import { useDestinationStore } from '../store/destinations';
import { getColors } from '../constants/colors';
import {
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
} from '../constants/layout';
import { Destination } from '../types/destination';
import type { DestinationsStackParamList } from '../navigation/RootNavigator';

type NavProp = NativeStackNavigationProp<DestinationsStackParamList>;

interface Section {
  title: string;
  data: Destination[];
}

export function DestinationsScreen() {
  const scheme = useColorScheme();
  const colors = getColors(scheme);
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavProp>();

  const destinations = useDestinationStore((s) => s.destinations);
  const removeDestination = useDestinationStore((s) => s.removeDestination);

  const localDestinations = destinations.filter((d) => d.type === 'local');
  const cloudDestinations = destinations.filter((d) => d.type !== 'local');

  const sections: Section[] = [
    ...(localDestinations.length > 0
      ? [{ title: 'Local Destinations', data: localDestinations }]
      : []),
    ...(cloudDestinations.length > 0
      ? [{ title: 'Cloud Destinations', data: cloudDestinations }]
      : []),
  ];

  const handleEdit = useCallback(
    (destination: Destination) => {
      navigation.navigate('AddDestination', { destinationId: destination.id });
    },
    [navigation]
  );

  const handleDelete = useCallback(
    (destination: Destination) => {
      Alert.alert(
        'Delete Destination',
        `Remove "${destination.name}"? This cannot be undone.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => removeDestination(destination.id),
          },
        ]
      );
    },
    [removeDestination]
  );

  const handleAdd = useCallback(() => {
    navigation.navigate('AddDestination', {});
  }, [navigation]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {destinations.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={[styles.emptyIcon]}>📁</Text>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            No destinations yet
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            Add a destination to start routing your photos
          </Text>
          <Pressable
            onPress={handleAdd}
            style={[styles.emptyButton, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.emptyButtonText}>Add First Destination</Text>
          </Pressable>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.cardWrapper}>
              <DestinationCard
                destination={item}
                onPress={() => handleEdit(item)}
              />
              <Pressable
                onPress={() => handleDelete(item)}
                style={[styles.deleteButton, { backgroundColor: colors.error }]}
                accessibilityLabel={`Delete ${item.name}`}
                accessibilityRole="button"
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
              </Pressable>
            </View>
          )}
          renderSectionHeader={({ section: { title } }) => (
            <Text style={[styles.sectionHeader, { color: colors.textSecondary, backgroundColor: colors.background }]}>
              {title}
            </Text>
          )}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + SPACING.xl },
          ]}
        />
      )}

      <Pressable
        onPress={handleAdd}
        style={[
          styles.fab,
          { backgroundColor: colors.primary, bottom: insets.bottom + SPACING.lg },
        ]}
        accessibilityLabel="Add destination"
        accessibilityRole="button"
      >
        <Text style={styles.fabText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: SPACING.md,
  },
  sectionHeader: {
    fontSize: FONT_SIZE.caption,
    fontWeight: FONT_WEIGHT.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  cardWrapper: {
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  deleteButton: {
    alignSelf: 'flex-end',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: FONT_SIZE.caption,
    fontWeight: FONT_WEIGHT.medium,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
    gap: SPACING.md,
  },
  emptyIcon: {
    fontSize: 56,
  },
  emptyTitle: {
    fontSize: FONT_SIZE.subtitle,
    fontWeight: FONT_WEIGHT.semibold,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: FONT_SIZE.body,
    textAlign: 'center',
    lineHeight: 24,
  },
  emptyButton: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.xl,
    borderRadius: BORDER_RADIUS.lg,
    marginTop: SPACING.sm,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontSize: FONT_SIZE.body,
    fontWeight: FONT_WEIGHT.semibold,
  },
  fab: {
    position: 'absolute',
    right: SPACING.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 6,
  },
  fabText: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: FONT_WEIGHT.regular,
    lineHeight: 32,
  },
});
