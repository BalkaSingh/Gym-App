import Ionicons from "@expo/vector-icons/Ionicons";
import { StyleSheet, TouchableOpacity, Text } from "react-native";

type ButtonProps = {
  onPress: () => void; 
}

// Generic component for a button with a plus icon in it
export default function Button({onPress}: ButtonProps) {
  return (
    <TouchableOpacity style={style.button} onPress={onPress}>
        <Ionicons name="add" size={40} color="blue" />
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
})