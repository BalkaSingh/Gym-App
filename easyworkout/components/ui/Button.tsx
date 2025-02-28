import { StyleSheet, TouchableOpacity, Text } from "react-native";


type ButtonProps = {
  text: string;
  onPress: () => void;
  disabled?: boolean;
}

export default function Button({text, onPress, disabled=false}: ButtonProps) {
  return (
    <TouchableOpacity style={disabled ? style.disabled : style.submit} onPress={onPress} disabled={disabled}>
      <Text style={style.login}>{text}</Text>
    </TouchableOpacity>
  );
}

const style = StyleSheet.create({
  submit: {
    width: '100%',
    height: 40,
    backgroundColor: 'blue',
    color: 'white',
    borderRadius: 10,
    textAlign: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    width: '100%',
    height: 40,
    backgroundColor: 'gray',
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