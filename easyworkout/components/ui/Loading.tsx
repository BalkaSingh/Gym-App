import { ActivityIndicator, StyleSheet, useColorScheme } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

type LoadingProps = {
  size: "small" | "large";
}

// This is a generic custom loading component that can be used throughout the app.
export default function Loading({size}: LoadingProps) {
  const colorScheme = useColorScheme();

  const color = colorScheme === "light" ? "black" : "white";

  return (
    <SafeAreaProvider style={style.loading}>
      <SafeAreaView>
        <ActivityIndicator size={size} color={color} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const style = StyleSheet.create({
  loading: {
    width: "100%",
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  }
});