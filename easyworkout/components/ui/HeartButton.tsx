import { StyleSheet, TouchableOpacity, useColorScheme } from "react-native";
import AntDesign from '@expo/vector-icons/AntDesign';

type ButtonProps = {
  liked: boolean;
  onPress: () => void;
};

// Generic component for a button with a heart/like icon in it
export default function LikeButton({ liked, onPress }: ButtonProps) {
  const colorScheme = useColorScheme();

  const color = colorScheme === "light" ? "black" : "white";

  return (
    <TouchableOpacity style={style.button} onPress={onPress}>
      {
        liked ? <AntDesign name="heart" size={24} color="red" /> :
        <AntDesign name="hearto" size={24} color={color} />
      }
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
    justifyContent: 'center'
  },
});
