import { Dispatch, SetStateAction, useState } from 'react';
import DropDownPicker from 'react-native-dropdown-picker';
import { Text, View, StyleSheet } from 'react-native';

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

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{dropDownLabel}</Text>
      <DropDownPicker
        open={open}
        value={value}
        items={options}
        setOpen={setOpen}
        setValue={setValue}
        dropDownDirection="TOP"
        style={styles.dropdown}
        dropDownContainerStyle={styles.dropdownContainer}
        textStyle={styles.text}
        labelStyle={styles.labelStyle}
        placeholderStyle={styles.placeholder}
      />
    </View>
  );
}

const styles = StyleSheet.create({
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
  text: {
    fontSize: 16,
    color: '#333',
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