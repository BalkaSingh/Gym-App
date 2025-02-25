import { Text, StyleSheet } from "react-native";

export default function PageHeading({ text, styles }: { text: string, styles?: { color: string } }) {
  return (
    <Text style={[style.heading, styles]}>{text}</Text>
  );
}

const style = StyleSheet.create({
  heading: {
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 36
  }
});
