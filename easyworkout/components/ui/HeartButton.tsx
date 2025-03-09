import Ionicons from "@expo/vector-icons/Ionicons";
import { StyleSheet, TouchableOpacity } from "react-native";

type ButtonProps = {
  onPress: () => void;
};

// Generic component for a button with a heart/like icon in it
export default function LikeButton({ onPress }: ButtonProps) {
  return (
    <TouchableOpacity style={style.button} onPress={onPress}>
      <Ionicons name="heart" size={40} color="red" />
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
});
