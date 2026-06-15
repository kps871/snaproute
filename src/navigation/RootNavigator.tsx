import React from 'react';
import { Text, useColorScheme } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CameraScreen } from '../screens/CameraScreen';
import { DestinationsScreen } from '../screens/DestinationsScreen';
import { AddDestinationScreen } from '../screens/AddDestinationScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { getColors } from '../constants/colors';
import { FONT_SIZE, FONT_WEIGHT } from '../constants/layout';

export type TabParamList = {
  Camera: undefined;
  Destinations: undefined;
  Settings: undefined;
};

export type DestinationsStackParamList = {
  DestinationsList: undefined;
  AddDestination: { destinationId?: string };
};

const Tab = createBottomTabNavigator<TabParamList>();
const DestinationsStack = createNativeStackNavigator<DestinationsStackParamList>();

function DestinationsNavigator() {
  const scheme = useColorScheme();
  const colors = getColors(scheme);

  return (
    <DestinationsStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: FONT_WEIGHT.semibold },
      }}
    >
      <DestinationsStack.Screen
        name="DestinationsList"
        component={DestinationsScreen}
        options={{ title: 'Destinations' }}
      />
      <DestinationsStack.Screen
        name="AddDestination"
        component={AddDestinationScreen}
        options={{ title: 'Add Destination' }}
      />
    </DestinationsStack.Navigator>
  );
}

export function RootNavigator() {
  const scheme = useColorScheme();
  const colors = getColors(scheme);

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
          },
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textSecondary,
          tabBarLabelStyle: {
            fontSize: FONT_SIZE.caption,
            fontWeight: FONT_WEIGHT.medium,
          },
        }}
      >
        <Tab.Screen
          name="Camera"
          component={CameraScreen}
          options={{
            tabBarLabel: 'Camera',
            tabBarIcon: ({ color }) => (
              <Text style={{ fontSize: 22, color }}>📷</Text>
            ),
          }}
        />
        <Tab.Screen
          name="Destinations"
          component={DestinationsNavigator}
          options={{
            tabBarLabel: 'Destinations',
            tabBarIcon: ({ color }) => (
              <Text style={{ fontSize: 22, color }}>📁</Text>
            ),
          }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{
            headerShown: true,
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.text,
            headerTitleStyle: { fontWeight: FONT_WEIGHT.semibold },
            title: 'Settings',
            tabBarLabel: 'Settings',
            tabBarIcon: ({ color }) => (
              <Text style={{ fontSize: 22, color }}>⚙️</Text>
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
