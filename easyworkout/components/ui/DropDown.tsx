import { Dispatch, SetStateAction, useState } from 'react';
import DropDownPicker from 'react-native-dropdown-picker';
import { Text, View, StyleSheet, useColorScheme } from 'react-native';

export type DropDownItem = {
  label: string;
  value: string;
}

type DropDownProps = {
  value:string, 
  setValue: Dispatch<SetStateAction<string>>; // basically a setState function
  options: DropDownItem[];
  dropDownLabel: string
}

export default function DropDown({ value, setValue, options, dropDownLabel }: DropDownProps) {
  const [open, setOpen] = useState<boolean>(false);

  const colorScheme = useColorScheme();

  const drobDownTheme = colorScheme === "light" ? style.lightTheme : style.darkTheme;

  return (
    <View style={style.container}>
      <Text style={style.label}>{dropDownLabel}</Text>
      <DropDownPicker
        open={open}
        value={value}
        items={options}
        setOpen={setOpen}
        setValue={setValue}
        dropDownDirection="TOP"
        style={style.dropdown}
        dropDownContainerStyle={style.dropdownContainer}
        textStyle={style.text}
        labelStyle={style.labelStyle}
        placeholderStyle={style.placeholder}
      />
    </View>
  );
}

const style = StyleSheet.create({
  container: {
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
    color: '#333',
  },
  dropdown: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#007bff',
    borderRadius: 8,
    paddingHorizontal: 10,
  },
  dropdownContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#007bff',
  },
  lightTheme: {

  },
  darkTheme: {

  },
  text: {
    fontSize: 16,
    color: '#000000',
  },
  labelStyle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007bff',
  },
  placeholder: {
    color: '#888',
  },
});