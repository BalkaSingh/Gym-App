import { StyleSheet, TouchableOpacity, Text, GestureResponderEvent } from "react-native";


type ButtonProps = {
  text: string;
  onPress: () => void; 
}

export default function Button({text, onPress}: ButtonProps) {
  return (
    <TouchableOpacity style={style.submit} onPress={onPress}>
      <Text style={style.login}>{text}</Text>
    </TouchableOpacity>
  );
}

const style = StyleSheet.create({
  submit: {
    width: '75%',
    height: 40,
    backgroundColor: 'blue',
    color: 'white',
    borderRadius: 10,
    textAlign: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  login: {
    color: '#ffffff',
    fontSize: 15
  },
  error: {
    color: 'red',
    fontSize: 15
  }
})