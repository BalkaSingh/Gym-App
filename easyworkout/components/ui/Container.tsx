import { Colors } from "@/constants/Colors";
import { ReactNode } from "react";
import { Platform, StyleSheet, useColorScheme } from "react-native";
import { ScrollView } from "react-native";

type ContainerProps = {
  children: ReactNode
}

// This is a generic custom container component that can be used throughout the app.
export default function Container({children}: ContainerProps) {
  const colorScheme = useColorScheme();

  const background = colorScheme === "light" ? style.lightTheme : style.darkTheme;

  const height = Platform.OS === "web" ? "100%" : null;

  return (
    <ScrollView contentContainerStyle={[style.container, background, { height: height }]}>{children}</ScrollView>
  );
}

const style = StyleSheet.create({
  container: {
    width: '100%',
    paddingVertical: 25,
    paddingHorizontal: 25
  },
  lightTheme: {
    backgroundColor: Colors.light.background
  },
  darkTheme: {
    backgroundColor: Colors.dark.background
  },
  lightThemeText: {
    color: Colors.black
  },
  darkThemeText: {
    color: Colors.white
  },
})
