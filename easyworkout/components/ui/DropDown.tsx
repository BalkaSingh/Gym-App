import { Dispatch, SetStateAction, useState } from 'react';
import DropDownPicker from 'react-native-dropdown-picker';
import { Text, View } from 'react-native';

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

export default function DropDown({value, setValue, options, dropDownLabel} : DropDownProps) {
  const [open, setOpen] = useState<boolean>(false);

  return (
    <View>
      <Text>{dropDownLabel}</Text>
      <DropDownPicker
        open={open}
        value={value}
        items={options}
        setOpen={setOpen}
        setValue={setValue}
        dropDownDirection="TOP"
      />
    </View>
  );
}