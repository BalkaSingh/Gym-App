import { Colors } from "@/constants/Colors";
import { ReactNode } from "react";
import { StyleSheet, useColorScheme } from "react-native";
import { ScrollView } from "react-native";

type ContainerProps = {
  children: ReactNode
}

// This is a generic custom container component that can be used throughout the app.
export default function Container({children}: ContainerProps) {
  const colorScheme = useColorScheme();

  const background = colorScheme === "light" ? style.lightTheme : style.darkTheme;

  return (
    <ScrollView contentContainerStyle={[style.container, background]}>{children}</ScrollView>
  );
}

const style = StyleSheet.create({
  container: {
    width: '100%',
    paddingVertical: 45,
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
