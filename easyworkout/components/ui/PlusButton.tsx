import { Colors } from "@/constants/Colors";
import Ionicons from "@expo/vector-icons/Ionicons";
import { StyleSheet, TouchableOpacity, Text, useColorScheme } from "react-native";

type ButtonProps = {
  onPress: () => void; 
}

// Generic component for a button with a plus icon in it
export default function Button({onPress}: ButtonProps) {
  const colorScheme = useColorScheme();
  const buttonColor = colorScheme === "light" ? style.lightTheme : style.darkTheme;

  return (
    <TouchableOpacity style={[style.button, buttonColor]} onPress={onPress}>
        <Ionicons name="add" size={40} color={ Colors[colorScheme ?? "light"].button } />
    </TouchableOpacity>
  );
}

const style = StyleSheet.create({
  button: {
    height: 50,
    width: 50,
    borderRadius: 100,
    textAlign: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: 'white',
  },
  lightTheme: {
    backgroundColor: Colors.white
  },
  darkTheme: {
    backgroundColor: Colors.black
  }
})
