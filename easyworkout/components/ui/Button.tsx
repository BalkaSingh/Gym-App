import { Colors } from "@/constants/Colors";
import { StyleSheet, TouchableOpacity, Text, useColorScheme } from "react-native";

type ButtonProps = {
  text: string;
  onPress: () => void; 
}

export default function Button({text, onPress}: ButtonProps) {
  const colorScheme = useColorScheme();

  const buttonStyle = colorScheme === "light" ? style.lightThemeContainer : style.darkThemeContainer;
  const fontColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;

  return (
    <TouchableOpacity style={[style.submit, buttonStyle]} onPress={onPress}>
      <Text style={[style.login, fontColor]}>{text}</Text>
    </TouchableOpacity>
  );
}

const style = StyleSheet.create({
  submit: {
    width: '100%',
    height: 40,
    backgroundColor: 'blue',
    borderRadius: 10,
    textAlign: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  login: {
    fontSize: 15,
    fontWeight: 'bold',
    fontFamily: 'Outfit'
  },
  error: {
    color: 'red',
    fontSize: 15
  },
  lightThemeContainer: {
    backgroundColor: Colors.light.button
  },
  darkThemeContainer: {
    backgroundColor: Colors.dark.button
  },
  lightThemeText: {
    color: Colors.white
  },
  darkThemeText: {
    color: Colors.white
  }
})
