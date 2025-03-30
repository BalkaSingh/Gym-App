import { Colors } from "@/constants/Colors";
import { StyleSheet, TouchableOpacity, Text, useColorScheme, Platform } from "react-native";

type ButtonProps = {
  text: string;
  onPress: () => void;
  // Width property is only used for web so that the button doesn't stretch across the whole page.
  width?: string
}

// Same as Button but with a different style
export default function ReverseButton({text, onPress, width}: ButtonProps) {
  const colorScheme = useColorScheme();

  const buttonStyle = colorScheme === "light" ? style.lightTheme : style.darkTheme;
  const fontColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;

  const buttonWidth = width && Platform.OS === "web" ? `${width}%` : "100%";

  return (
    <TouchableOpacity style={[style.submit, buttonStyle, { width: buttonWidth as any }]} onPress={onPress}>
      <Text style={[style.login, fontColor]}>{text}</Text>
    </TouchableOpacity>
  );
}

const style = StyleSheet.create({
  submit: {
    width: '100%',
    height: 40,
    color: 'blue',
    borderRadius: 10,
    textAlign: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  login: {
    fontSize: 15,
    fontFamily: 'Outfit'
  },
  error: {
    color: 'red',
    fontSize: 15
  },
  lightTheme: {
    backgroundColor: Colors.light.light
  },
  darkTheme: {
    backgroundColor: Colors.dark.light
  },
  lightThemeText: {
    color: Colors.black
  },
  darkThemeText: {
    color: Colors.white
  }
})
