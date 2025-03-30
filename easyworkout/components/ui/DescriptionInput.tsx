import { Colors } from "@/constants/Colors";
import { Controller, Control, RegisterOptions  } from "react-hook-form";
import { TextInput, StyleSheet, useColorScheme, Platform } from "react-native";

type FormInputProps = {
  control: Control<any>;
  name: string;
  placeholder: string;
  secureTextEntry: boolean;
  rules: RegisterOptions;
  // Width property is only used for web so that the input doesn't stretch across the whole page.
  width?: string;
}

// This is a form input component that accepts multiline text input.
// Its used when creating a new workout to write the description
export default function FormInput({
  control, 
  name, 
  placeholder, 
  secureTextEntry, 
  rules,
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
          style={[style.input, inputTheme, { width: inputWidth as any }]}
          editable
          multiline
          numberOfLines={9}
          maxLength={4000}
          placeholder={placeholder}
          placeholderTextColor={"#888"}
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
    fontSize: 16,
    borderRadius: 8,
    borderWidth: 2,
    paddingHorizontal: 10,
    paddingTop: 12,
    marginBottom: 10,
    fontFamily: 'Outfit'
  },
  lightTheme: {
    borderColor: Colors.light.tint,
    color: Colors.black
  },
  darkTheme: {
    borderColor: Colors.dark.tint,
    color: Colors.white
  }
});
