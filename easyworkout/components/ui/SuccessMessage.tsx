import { StyleSheet, Text } from "react-native";

export default function SuccessMessage({message}: {message: string}) {
  return (
    <Text style={style.success}>{message}</Text>
  );
}

const style = StyleSheet.create({
  success: {
    color: "green",
    fontSize: 15,
    fontFamily: 'Outfit',
    textAlign: "center"
  }
})
