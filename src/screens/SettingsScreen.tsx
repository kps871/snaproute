import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Switch,
  StyleSheet,
  Linking,
  Pressable,
  useColorScheme,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettingsStore } from '../store/settings';
import { getColors } from '../constants/colors';
import {
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
} from '../constants/layout';

const APP_VERSION = '1.0.0';

export function SettingsScreen() {
  const scheme = useColorScheme();
  const colors = getColors(scheme);
  const insets = useSafeAreaInsets();

  const {
    imageQuality,
    saveToCameraRoll,
    includeLocationData,
    uploadOnCellular,
    maxRetryAttempts,
    autoDeleteAfterUpload,
    updateSettings,
  } = useSettingsStore();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + SPACING.xl },
      ]}
    >
      <Section title="Photo Settings" colors={colors}>
        <SettingRow
          label="Image Quality"
          hint={`${Math.round(imageQuality * 100)}% — higher quality uses more storage`}
          colors={colors}
        >
          <View style={styles.stepper}>
            <Pressable
              onPress={() =>
                updateSettings({
                  imageQuality: Math.max(0.5, Math.round((imageQuality - 0.1) * 10) / 10),
                })
              }
              style={[styles.stepperButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
              accessibilityLabel="Decrease image quality"
            >
              <Text style={[styles.stepperButtonText, { color: colors.text }]}>−</Text>
            </Pressable>
            <Text style={[styles.stepperValue, { color: colors.text }]}>
              {Math.round(imageQuality * 100)}%
            </Text>
            <Pressable
              onPress={() =>
                updateSettings({
                  imageQuality: Math.min(1.0, Math.round((imageQuality + 0.1) * 10) / 10),
                })
              }
              style={[styles.stepperButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
              accessibilityLabel="Increase image quality"
            >
              <Text style={[styles.stepperButtonText, { color: colors.text }]}>+</Text>
            </Pressable>
          </View>
        </SettingRow>

        <SettingRow
          label="Save to Camera Roll"
          hint="Keep a copy in your default Camera Roll"
          colors={colors}
        >
          <Switch
            value={saveToCameraRoll}
            onValueChange={(v) => updateSettings({ saveToCameraRoll: v })}
            trackColor={{ false: colors.border, true: colors.primary }}
          />
        </SettingRow>

        <SettingRow
          label="Include Location Data"
          hint="Embed GPS coordinates in photos"
          colors={colors}
          last
        >
          <Switch
            value={includeLocationData}
            onValueChange={(v) => updateSettings({ includeLocationData: v })}
            trackColor={{ false: colors.border, true: colors.primary }}
          />
        </SettingRow>
      </Section>

      <Section title="Upload Settings" colors={colors}>
        <SettingRow
          label="Upload on Cellular"
          hint="Use mobile data for uploads"
          colors={colors}
        >
          <Switch
            value={uploadOnCellular}
            onValueChange={(v) => updateSettings({ uploadOnCellular: v })}
            trackColor={{ false: colors.border, true: colors.primary }}
          />
        </SettingRow>

        <SettingRow
          label="Max Retry Attempts"
          hint={`Retry failed uploads up to ${maxRetryAttempts} times`}
          colors={colors}
        >
          <View style={styles.stepper}>
            <Pressable
              onPress={() =>
                updateSettings({
                  maxRetryAttempts: Math.max(1, maxRetryAttempts - 1),
                })
              }
              style={[styles.stepperButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
              accessibilityLabel="Decrease retry attempts"
            >
              <Text style={[styles.stepperButtonText, { color: colors.text }]}>−</Text>
            </Pressable>
            <Text style={[styles.stepperValue, { color: colors.text }]}>
              {maxRetryAttempts}
            </Text>
            <Pressable
              onPress={() =>
                updateSettings({
                  maxRetryAttempts: Math.min(5, maxRetryAttempts + 1),
                })
              }
              style={[styles.stepperButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
              accessibilityLabel="Increase retry attempts"
            >
              <Text style={[styles.stepperButtonText, { color: colors.text }]}>+</Text>
            </Pressable>
          </View>
        </SettingRow>

        <SettingRow
          label="Auto-Delete After Upload"
          hint="Remove local staging files once uploaded"
          colors={colors}
          last
        >
          <Switch
            value={autoDeleteAfterUpload}
            onValueChange={(v) => updateSettings({ autoDeleteAfterUpload: v })}
            trackColor={{ false: colors.border, true: colors.primary }}
          />
        </SettingRow>
      </Section>

      <Section title="About" colors={colors}>
        <AboutRow
          label="Version"
          value={APP_VERSION}
          colors={colors}
        />
        <AboutRow
          label="Privacy Policy"
          onPress={() => Linking.openURL('https://snaproute.app/privacy')}
          colors={colors}
        />
        <AboutRow
          label="Terms of Service"
          onPress={() => Linking.openURL('https://snaproute.app/terms')}
          colors={colors}
        />
        <AboutRow
          label="Rate SnapRoute"
          onPress={() =>
            Linking.openURL(
              'itms-apps://itunes.apple.com/app/id0000000000?action=write-review'
            )
          }
          colors={colors}
          last
        />
      </Section>
    </ScrollView>
  );
}

interface SectionProps {
  title: string;
  children: React.ReactNode;
  colors: ReturnType<typeof getColors>;
}

function Section({ title, children, colors }: SectionProps) {
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
        {title.toUpperCase()}
      </Text>
      <View style={[styles.sectionBody, { backgroundColor: colors.surface }]}>
        {children}
      </View>
    </View>
  );
}

interface SettingRowProps {
  label: string;
  hint?: string;
  children: React.ReactNode;
  last?: boolean;
  colors: ReturnType<typeof getColors>;
}

function SettingRow({ label, hint, children, last, colors }: SettingRowProps) {
  return (
    <View
      style={[
        styles.row,
        !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
      ]}
    >
      <View style={styles.rowInfo}>
        <Text style={[styles.rowLabel, { color: colors.text }]}>{label}</Text>
        {hint !== undefined && (
          <Text style={[styles.rowHint, { color: colors.textSecondary }]}>
            {hint}
          </Text>
        )}
      </View>
      {children}
    </View>
  );
}

interface AboutRowProps {
  label: string;
  value?: string;
  onPress?: () => void;
  last?: boolean;
  colors: ReturnType<typeof getColors>;
}

function AboutRow({ label, value, onPress, last, colors }: AboutRowProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={onPress === undefined}
      style={({ pressed }) => [
        styles.row,
        !last && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
        },
        pressed && { opacity: 0.6 },
      ]}
    >
      <Text style={[styles.rowLabel, { color: colors.text }]}>{label}</Text>
      {value !== undefined ? (
        <Text style={[styles.rowValue, { color: colors.textSecondary }]}>
          {value}
        </Text>
      ) : (
        <Text style={[styles.rowChevron, { color: colors.textSecondary }]}>›</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: SPACING.md,
    gap: SPACING.xl,
  },
  section: {
    gap: SPACING.sm,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.caption,
    fontWeight: FONT_WEIGHT.semibold,
    letterSpacing: 0.8,
    paddingHorizontal: SPACING.sm,
  },
  sectionBody: {
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    gap: SPACING.md,
  },
  rowInfo: {
    flex: 1,
    gap: 2,
  },
  rowLabel: {
    fontSize: FONT_SIZE.body,
    fontWeight: FONT_WEIGHT.regular,
  },
  rowHint: {
    fontSize: FONT_SIZE.caption,
  },
  rowValue: {
    fontSize: FONT_SIZE.body,
  },
  rowChevron: {
    fontSize: 20,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  stepperButton: {
    width: 32,
    height: 32,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepperButtonText: {
    fontSize: FONT_SIZE.subtitle,
    fontWeight: FONT_WEIGHT.medium,
    lineHeight: 24,
  },
  stepperValue: {
    fontSize: FONT_SIZE.body,
    fontWeight: FONT_WEIGHT.medium,
    minWidth: 20,
    textAlign: 'center',
  },
});
