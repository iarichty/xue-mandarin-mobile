import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useThemePalette } from '@/hooks/useThemePalette';

export default function TabsLayout() {
  const { colors } = useThemePalette();

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Beranda',
          tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={color ? String(color) : undefined} />,
        }}
      />
      <Tabs.Screen
        name="learn"
        options={{
          title: 'Belajar',
          tabBarIcon: ({ color, size }) => <Ionicons name="book-outline" size={size} color={color ? String(color) : undefined} />,
        }}
      />
      <Tabs.Screen
        name="review"
        options={{
          title: 'Review',
          tabBarIcon: ({ color, size }) => <Ionicons name="layers-outline" size={size} color={color ? String(color) : undefined} />,
        }}
      />
      <Tabs.Screen
        name="practice"
        options={{
          title: 'Latihan',
          tabBarIcon: ({ color, size }) => <Ionicons name="mic-outline" size={size} color={color ? String(color) : undefined} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" size={size} color={color ? String(color) : undefined} />,
        }}
      />
    </Tabs>
  );
}
