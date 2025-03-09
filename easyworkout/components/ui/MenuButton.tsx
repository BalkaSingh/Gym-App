import { StyleSheet, TouchableOpacity, useColorScheme } from "react-native";
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

export default function MenuButton() {
  const colorScheme = useColorScheme();

  const color = colorScheme === "light" ? "black" : "white";

  return (
    <TouchableOpacity style={style.menu}>
      <MaterialCommunityIcons name="dots-vertical" size={24} color={color} />
    </TouchableOpacity>
  )
}

const style = StyleSheet.create({
  menu: {
    width: "10%",
    display: "flex",
    flexDirection: "row",
    justifyContent: "center"
  }
});
