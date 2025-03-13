import { Stack } from 'expo-router';

// this screen is shown when the user navigates to a route that does not exist
export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Oops!' }} />
    </>
  );
}