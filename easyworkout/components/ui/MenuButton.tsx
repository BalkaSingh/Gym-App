import { StyleSheet, useColorScheme, View } from "react-native";
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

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
    width: "10%",
    display: "flex",
    flexDirection: "row",
    justifyContent: "center"
  }
});
