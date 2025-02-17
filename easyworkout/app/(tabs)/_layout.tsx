import { Tabs, Redirect } from 'expo-router';
import React from 'react';
import { Platform, Text } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';

import { useSession } from '@/components/auth/ctx';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { session, isLoading } = useSession();

  // Here we can show loading screen or animation or whatever
  if (isLoading) {
    return <Text>Loading...</Text>;
  }

  // Only require authentication within the (app) group's layout as users
  // need to be able to access the (auth) group and sign in again.
  if (!session) {
    // On web, static rendering will stop here as the user is not authenticated
    // in the headless Node process that the pages are rendered in.
    return <Redirect href="/login" />;
  }
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
        tabBarStyle: Platform.select({
          ios: {
            position: 'absolute',
          },
          default: {},
        }),
      }}>
      <Tabs.Screen 
        name="index" 
        options={{ 
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? 'images-sharp' : 'images-outline'} 
              color={color} 
              size={24} 
            />
          ),
        }} 
      />
      {/* <Tabs.Screen 
        name="login" 
        options={{ 
          title: 'Login',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? 'images-sharp' : 'images-outline'} 
              color={color} 
              size={24} 
            />
          ),
        }} 
      />
      <Tabs.Screen 
        name="register" 
        options={{ 
          title: 'Register',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? 'images-sharp' : 'images-outline'} 
              color={color} 
              size={24} 
            />
          ),
        }} 
      /> */}
    </Tabs>
  );
}
