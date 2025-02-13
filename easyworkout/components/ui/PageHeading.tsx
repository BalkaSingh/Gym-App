import { Text, StyleSheet } from "react-native";

export default function PageHeading({ text }: { text: string}) {
  return (
    <Text style={style.heading}>{text}</Text>
  );
}

const style = StyleSheet.create({
  heading: {
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 24
  }
});