import { Colors } from "@/constants/Colors";
import { Controller, Control, RegisterOptions  } from "react-hook-form";
import { TextInput, StyleSheet, useColorScheme, Platform } from "react-native";

type FormInputProps = {
  control: Control<any>;
  name: string;
  placeholder: string;
  secureTextEntry: boolean
  rules: RegisterOptions
  enabled?: boolean
  isNumberInput?: boolean
  // Width property is only used for web so that the input doesn't stretch across the whole page.
  width?: string
}

// This is a form input component that accepts single line text input.
export default function FormInput({
  control, 
  name, 
  placeholder, 
  secureTextEntry, 
  rules,
  enabled=true,
  isNumberInput=false,
  width
}: FormInputProps) {
  const colorScheme = useColorScheme();

  const inputTheme = colorScheme === "light" ? style.lightTheme : style.darkTheme;

  const inputWidth = width && Platform.OS === "web" ? `${width}%` : "100%";

  return (
    <Controller 
      control={control} 
      rules={rules} 
      render={({ field: { onChange, onBlur, value } }) => (
        <TextInput
          style={[enabled ? style.input : style.disabled, inputTheme, { width: inputWidth as any }]}
          placeholder={placeholder}
          placeholderTextColor="#888"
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
    fontSize: 16,
    borderRadius: 8,
    borderWidth: 2,
    paddingHorizontal: 10,
    marginBottom: 10,
    fontFamily: 'Outfit'
  },
  disabled: {
    width: '100%',
    height: 50,
    backgroundColor: '#d3d3d3',
    fontSize: 16,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 10
  },
  lightTheme: {
    borderColor: Colors.light.tint,
    color: Colors.black
  },
  darkTheme: {
    borderColor: Colors.dark.tint,
    color: Colors.white
  },
});
