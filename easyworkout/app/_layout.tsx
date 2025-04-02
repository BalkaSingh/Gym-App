import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { SessionProvider, useSession } from '@/components/auth/ctx';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import { MenuProvider } from 'react-native-popup-menu';
import PageHeading from '@/components/ui/PageHeading';
import { AppState, AppStateStatus } from 'react-native';
import { useOnForegroundFocus } from '@/hooks/useOnForegroundFocus';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    Satoshi: require('../assets/fonts/Satoshi-Regular.otf'),
    Outfit: require('../assets/fonts/Outfit-VariableFont_wght.ttf')
  });

  // if fonts is loaded, hide the splash screen
  // this is a workaround for compatibility with expo-router
  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  DarkTheme.colors.background = Colors.dark.background;
  DefaultTheme.colors.background = Colors.light.background;

  // set the status bar style based on the color scheme
  // the +not-found route is used to show a default page when access a route that does not exist
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <SessionProvider>
        <MenuProvider>
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }}  />
            <Stack.Screen 
              name="profile/edit/index" 
              options={{ 
                presentation: 'modal',
                title: 'Edit Profile',
                headerTitleStyle: { fontFamily: 'Outfit' }
            }} />
            <Stack.Screen 
              name="workouts/addExerciseToWorkout" 
              options={{ 
                presentation: 'modal',
                title: 'Add exercise to workouts',
                headerTitleStyle: { fontFamily: 'Outfit' }
            }} />
            <Stack.Screen 
              name="workouts/addExerciseToWorkout" 
              options={{ 
                presentation: 'modal',
                title: 'Add exercise to workouts',
                headerTitleStyle: { fontFamily: 'Outfit' }
            }} />
            <Stack.Screen 
              name="progress/addWorkoutToProgress/index" 
              options={{ 
                presentation: 'modal',
                title: 'Mark a workout as completed',
                headerTitleStyle: { fontFamily: 'Outfit' }
            }} />
            <Stack.Screen 
              name="progress/completedWorkouts/index" 
              options={{ 
                presentation: 'modal',
                title: 'All completed workouts',
                headerTitleStyle: { fontFamily: 'Outfit' }
            }} />
            <Stack.Screen 
              name="progress/progressionData/index" 
              options={{ 
                presentation: 'modal',
                title: 'Progression Data',
                headerTitleStyle: { fontFamily: 'Outfit' }
            }} />
            <Stack.Screen 
              name="progress/updateWorkoutProgress/index" 
              options={{ 
                presentation: 'modal',
                title: 'Update progress date',
                headerTitleStyle: { fontFamily: 'Outfit' }
            }} />
            <Stack.Screen 
              name="profile/createWorkout/index" 
              options={{ 
                presentation: 'modal',
                title: 'Create Workout',
                headerTitleStyle: { fontFamily: 'Outfit' }
            }} />
            <Stack.Screen
              name="profiles/index"
              options={{ 
                presentation: 'modal',
                title: 'Profile' 
              }}
            />
           <Stack.Screen
              name="(auth)/register/index"
              options={{ 
                presentation: 'modal',
                title: 'Register',
                headerShown: false, 
              }}
            /> 
            <Stack.Screen
              name="(auth)/passwordReset/index"
              options={{ 
                presentation: 'modal',
                title: 'Password Reset', 
                headerTitleStyle: { fontFamily: 'Outfit' }
              }}
            />
            <Stack.Screen 
              name="workouts/workout/index" 
              options={{ 
                presentation: 'modal',
                title: 'Workout Details',
                headerTitleStyle: { fontFamily: 'Outfit' }
            }} />
            <Stack.Screen 
              name="workouts/edit/index" 
              options={{ 
                presentation: 'modal',
                title: 'Edit Workout',
                headerTitleStyle: { fontFamily: 'Outfit' }
            }} />
            <Stack.Screen 
              name="+not-found" 
              options={{
              presentation: 'modal',
          }} />
          </Stack>
          <StatusBar style="auto" />
        </MenuProvider>
      </SessionProvider>
    </ThemeProvider>
  );
}
