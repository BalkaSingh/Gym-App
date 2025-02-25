import { Controller, Control, RegisterOptions  } from "react-hook-form";
import { TextInput, StyleSheet } from "react-native";

type FormInputProps = {
  control: Control<any>;
  name: string;
  placeholder: string;
  secureTextEntry: boolean
  rules: RegisterOptions
}

export default function FormInput({
  control, 
  name, 
  placeholder, 
  secureTextEntry, 
  rules
}: FormInputProps) {
  return (
    <Controller 
      control={control} 
      rules={rules} 
      render={({ field: { onChange, onBlur, value } }) => (
        <TextInput
          style={style.input}
          editable
          multiline
          numberOfLines={9}
          maxLength={4000}
          placeholder={placeholder}
          onBlur={onBlur}
          secureTextEntry={secureTextEntry}
          onChangeText={onChange}
          value={value}
        />
      )}
      name={name}
    />
  );
}

const style = StyleSheet.create({
  input: {
    width: '100%',
    height : 200,
    textAlignVertical: 'top',
    backgroundColor: '#ffffff',
    fontSize: 16,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 10
  },
});