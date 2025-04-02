import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';

import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';

import { useSession } from '@/components/auth/ctx';
import Loading from '@/components/ui/Loading';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { session, isLoading } = useSession();

  // Here we can show loading screen or animation or whatever
  if (isLoading) {
    return <Loading size='small'/>;
  }

  const tabBarPosition = Platform.OS === "web" ? "top" : "bottom";

  // depending on the session, we can show different tabs
  // href null is used to disable the tab so it won't be shown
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
        tabBarPosition: tabBarPosition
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
            name="exercises/index" 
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
            name="logging/index"
            options={{
              title: 'Logging',
              tabBarIcon: ({ color, focused }) => (
                <MaterialCommunityIcons 
                  name={focused ? 'book-open' : 'book-open-outline'}
                  size={24} 
                  color={color}  
                />
              ),
              tabBarLabelStyle: { fontFamily: 'Outfit' }
            }}
            key={"logging"}
          />,
          <Tabs.Screen
            name="login/index"
            options={{
              href: null,
              tabBarLabelStyle: { fontFamily: 'Outfit' }
            }}
            key={"login"}
          />,
          <Tabs.Screen 
            name="ai/index" 
            options={{ 
              title: 'AI',
              tabBarIcon: ({ color, focused }) => (
                <Ionicons 
                  name={focused ? 'sparkles' : 'sparkles-outline'} 
                  color={color} 
                  size={24} 
                />
              ),
              tabBarLabelStyle: { fontFamily: 'Outfit' }
            }}
            key={"ai-suggestions"}
          />,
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
            name="exercises/index" 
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
            name="login/index"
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
            name="workouts/index" 
            options={{
              href: null, 
            }}
            key={"workouts"}
          />,
          <Tabs.Screen
            name="logging/index"
            options={{
              href: null
            }}
            key={"logging"}
          />,
          <Tabs.Screen 
            name="ai/index" 
            options={{ 
              href: null,
            }}
            key={"ai-suggestions"}
          />,
        ]
      )}
    </Tabs>
  );
}
