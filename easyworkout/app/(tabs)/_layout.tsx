import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';

import { useSession } from '@/components/auth/ctx';
import Loading from '@/components/ui/Loading';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { session, isLoading } = useSession();

  // Here we can show loading screen or animation or whatever
  if (isLoading) {
    return <Loading size='small' color='white' />;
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
      { session ? (
        [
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
              tabBarLabelStyle: { fontFamily: 'Outfit' }
            }}
            key={"home"}
          />,
          <Tabs.Screen 
            name="exercises" 
            options={{ 
              title: 'Exercises',
              tabBarIcon: ({ color, focused }) => (
                <Ionicons 
                  name={focused ? 'images-sharp' : 'images-outline'} 
                  color={color} 
                  size={24} 
                />
              ),
              tabBarLabelStyle: { fontFamily: 'Outfit' }
            }}
            key={"exercises"}
          />,
          <Tabs.Screen 
            name="workouts/index" 
            options={{ 
              title: 'My Workouts',
              tabBarIcon: ({ color, focused }) => (
                <Ionicons 
                  name={focused ? 'images-sharp' : 'images-outline'} 
                  color={color} 
                  size={24} 
                />
              ),
              tabBarLabelStyle: { fontFamily: 'Outfit' },
            }}
            key={"workouts"}
          />,
          <Tabs.Screen
            name="profile/index"
            options={{
              title: 'Profile',
              tabBarIcon: ({ color, focused }) => (
                <Ionicons
                  name={focused ? 'person-circle' : 'person-circle-outline'}
                  color={color}
                  size={24}
                />
              ),
              tabBarLabelStyle: { fontFamily: 'Outfit' }
            }}
            key={"profile"}
          />,
          <Tabs.Screen
            name="login"
            options={{
              href: null,
              tabBarLabelStyle: { fontFamily: 'Outfit' }
            }}
            key={"login"}
          />,
          <Tabs.Screen
            name="register"
            options={{
              href: null,
              tabBarLabelStyle: { fontFamily: 'Outfit' }
            }}
            key={"register"}
          />,
          <Tabs.Screen
            name="passwordReset"
            options={{
              href: null,
              tabBarLabelStyle: { fontFamily: 'Outfit' }
            }}
            key="passwordReset"
          />
        ]
      ) : (
        [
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
              tabBarLabelStyle: { fontFamily: 'Outfit' }
            }}
            key={"home"}
          />,
          <Tabs.Screen 
            name="exercises" 
            options={{ 
              title: 'Exercises',
              tabBarIcon: ({ color, focused }) => (
                <Ionicons 
                  name={focused ? 'images-sharp' : 'images-outline'} 
                  color={color} 
                  size={24} 
                />
              ),
              tabBarLabelStyle: { fontFamily: 'Outfit' }
            }} 
            key={"exercises"}
          />,
          <Tabs.Screen
            name="profile/index"
            options={{
              href: null,
              tabBarLabelStyle: { fontFamily: 'Outfit' }
            }}
            key={"profile"}
          />,
          <Tabs.Screen
            name="login"
            options={{
              title: 'Login',
              tabBarIcon: ({ color, focused }) => (
                <Ionicons
                  name={focused ? 'person-circle' : 'person-circle-outline'}
                  color={color}
                  size={24}
                />
              ),
              tabBarLabelStyle: { fontFamily: 'Outfit' }
            }}
            key={"login"}
          />,
          <Tabs.Screen
            name="register"
            options={{
              href: null,
              tabBarLabelStyle: { fontFamily: 'Outfit' }
            }}
            key={"register"}
          />,
          <Tabs.Screen
            name="passwordReset"
            options={{
              href: null,
            }}
            key={"passwordReset"}
          />,
          <Tabs.Screen 
            name="workouts/index" 
            options={{
              href: null, 
            }}
            key={"workouts"}
          />,
        ]
      )}
    </Tabs>
  );
}
