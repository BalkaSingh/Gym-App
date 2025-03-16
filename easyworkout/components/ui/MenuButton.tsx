import { StyleSheet, useColorScheme, View } from "react-native";
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

// This is a generic custom menu button component that can be used throughout the app.
// It is used to display the edit and delete options in the workout list.
export default function MenuButton() {
  const colorScheme = useColorScheme();

  const color = colorScheme === "light" ? "black" : "white";

  return (
    <View style={style.menu}>
      <MaterialCommunityIcons name="dots-vertical" size={24} color={color} />
    </View>
  )
}

const style = StyleSheet.create({
  menu: {
    marginRight: 10,
    display: "flex",
    flexDirection: "row",
    justifyContent: "center"
  }
});
