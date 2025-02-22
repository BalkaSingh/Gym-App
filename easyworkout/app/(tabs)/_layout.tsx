import { Tabs, Redirect } from 'expo-router';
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

  // // Only require authentication within the (app) group's layout as users
  // // need to be able to access the (auth) group and sign in again.
  // if (!session) {
  //   // On web, static rendering will stop here as the user is not authenticated
  //   // in the headless Node process that the pages are rendered in.
  //   return <Redirect href="/login" />;
  // }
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
            }}
            key={"exercises"}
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
            }}
            key={"profile"}
          />,
          <Tabs.Screen
            name="profile/edit"
            options={{
              href: null,
            }}
            key={"profileEdit"}
          />,
          <Tabs.Screen
            name="login"
            options={{
              href: null,
            }}
            key={"login"}
          />,
          <Tabs.Screen
            name="register"
            options={{
              href: null,
            }}
            key={"register"}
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
            }} 
            key={"exercises"}
          />,
          <Tabs.Screen
            name="profile/index"
            options={{
              href: null,
            }}
            key={"profile"}
          />,
          <Tabs.Screen
            name="profile/edit"
            options={{
              href: null,
            }}
            key={"profileEdit"}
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
            }}
            key={"login"}
          />,
          <Tabs.Screen
            name="register"
            options={{
              href: null,
            }}
            key={"register"}
          />,
        ]
      )}
    </Tabs>
  );
}
