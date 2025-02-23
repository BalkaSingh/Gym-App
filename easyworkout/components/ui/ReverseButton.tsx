import { StyleSheet, TouchableOpacity, Text } from "react-native";


type ButtonProps = {
  text: string;
  onPress: () => void; 
}

export default function ReverseButton({text, onPress}: ButtonProps) {
  return (
    <TouchableOpacity style={style.submit} onPress={onPress}>
      <Text style={style.login}>{text}</Text>
    </TouchableOpacity>
  );
}

const style = StyleSheet.create({
  submit: {
    width: '100%',
    height: 40,
    backgroundColor: 'white',
    color: 'blue',
    borderRadius: 10,
    textAlign: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  login: {
    color: 'blue',
    fontSize: 15
  },
  error: {
    color: 'red',
    fontSize: 15
  }
})