import { useRef, useEffect } from "react";
import { AppState } from "react-native";

// This hook is used to run a function when the app comes to the foreground.
// Taken from https://shemseddine.medium.com/a-react-native-hook-for-when-the-app-is-back-in-focus-d7023799d085
export const useOnForegroundFocus = (
    onFocus: () => void,
    runOnStartup: boolean | undefined = false
) => {
    const appState = useRef(AppState.currentState);
  
    useEffect(() => {
      console.log('useOnForegroundFocus');
      const subscription = AppState.addEventListener('change', (nextAppState) => {
        if (
          appState.current.match(/inactive|background/) &&
          nextAppState === 'active'
        ) {
          onFocus();
        }
  
        appState.current = nextAppState;
      });
  
      if (runOnStartup) {
        onFocus();
      }
  
      return () => {
        subscription?.remove();
      };
    }, []);
};