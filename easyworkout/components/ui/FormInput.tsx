import { Controller, Control, RegisterOptions  } from "react-hook-form";
import { TextInput, StyleSheet } from "react-native";

type FormInputProps = {
  control: Control<any>;
  name: string;
  placeholder: string;
  secureTextEntry: boolean
  rules: RegisterOptions
  enabled?: boolean
  isNumberInput?: boolean
}

export default function FormInput({
  control, 
  name, 
  placeholder, 
  secureTextEntry, 
  rules,
  enabled=true,
  isNumberInput=false
}: FormInputProps) {
  return (
    <Controller 
      control={control} 
      rules={rules} 
      render={({ field: { onChange, onBlur, value } }) => (
        <TextInput
          style={enabled ? style.input : style.disabled}
          placeholder={placeholder}
          onBlur={onBlur}
          secureTextEntry={secureTextEntry}
          onChangeText={onChange}
          value={value}
          editable={enabled}
          keyboardType={ isNumberInput ? "numeric" : "default" }
        />
      )}
      name={name}
    />
  );
}

const style = StyleSheet.create({
  input: {
    width: '100%',
    height: 50,
    backgroundColor: '#ffffff',
    fontSize: 16,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 10
  },
  disabled: {
    width: '100%',
    height: 50,
    backgroundColor: '#d3d3d3',
    fontSize: 16,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 10
  }
});