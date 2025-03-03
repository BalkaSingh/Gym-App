import { Colors } from "@/constants/Colors";
import { Text, StyleSheet, useColorScheme } from "react-native";

export default function PageHeading({ text }: { text: string }) {
  const colorScheme = useColorScheme();

  const textColor = colorScheme === "light" ? style.lightText : style.darkText;

  return (
    <Text style={[style.heading, textColor]}>{text}</Text>
  );
}

const style = StyleSheet.create({
  heading: {
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 36,
    fontFamily: 'Satoshi'
  },
  lightText: {
    color: Colors.black
  },
  darkText: {
    color: Colors.dark.platinum
  }
});
