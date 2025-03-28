import { Dispatch, SetStateAction, useState } from 'react';
import DropDownPicker from 'react-native-dropdown-picker';
import { Text, View, StyleSheet, useColorScheme } from 'react-native';
import { Colors } from '@/constants/Colors';

export type DropDownItem = {
  label: string;
  value: string;
}

type DropDownProps = {
  value:string | number, 
  setValue: Dispatch<SetStateAction<string | number>>; // basically a setState function
  options: DropDownItem[];
  dropDownLabel: string
}

// This is a custom dropdown component that uses the react-native-dropdown-picker library.
// It is used to select a value from a list of options.
export default function DropDown({ value, setValue, options, dropDownLabel }: DropDownProps) {
  const [open, setOpen] = useState<boolean>(false);

  const colorScheme = useColorScheme();

  const dropDownTheme = colorScheme === "light" ? style.lightTheme : style.darkTheme;
  const colorTheme = colorScheme === "light" ? "LIGHT" : "DARK";

  return (
    <View style={style.container}>
      <Text style={[style.label, dropDownTheme]}>{dropDownLabel}</Text>
      <DropDownPicker
        open={open}
        value={value}
        items={options}
        setOpen={setOpen}
        setValue={setValue}
        dropDownDirection="TOP"
        listMode="SCROLLVIEW"
        style={[style.dropdown, dropDownTheme]}
        dropDownContainerStyle={[style.dropdownContainer, dropDownTheme]}
        textStyle={[style.text, dropDownTheme]}
        labelStyle={style.labelStyle}
        placeholderStyle={style.placeholder}
        theme={colorTheme}
        zIndex={1000}
        zIndexInverse={3000}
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
    textAlign: 'center',
    fontFamily: 'Outfit'
  },
  dropdown: {
    borderWidth: 2,
    borderRadius: 8,
    paddingHorizontal: 10,
    fontFamily: 'Outfit'
  },
  dropdownContainer: {
    borderRadius: 8,
    borderWidth: 2
  },
  lightTheme: {
    backgroundColor: Colors.light.background,
    borderColor: Colors.light.tint,
    color: Colors.black
  },
  darkTheme: {
    backgroundColor: Colors.dark.background,
    borderColor: Colors.dark.tint,
    color: Colors.white
  },
  text: {
    fontSize: 16,
    color: '#000000',
    fontFamily: 'Outfit'
  },
  labelStyle: {
    fontSize: 16,
    fontWeight: '600'
  },
  placeholder: {
    color: '#888',
    fontFamily: 'Outfit'
  },
});
