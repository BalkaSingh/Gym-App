import { StyleSheet, Text } from "react-native";

export default function ErrorMessage({message}: {message: string}) {
  return (
    <Text style={style.error}>{message}</Text>
  );
}

const style = StyleSheet.create({
  error: {
    color: "red",
    fontSize: 15,
    fontFamily: 'Outfit',
    textAlign: "center"
  }
})
