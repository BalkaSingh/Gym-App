import { Dispatch, SetStateAction, useState } from 'react';
import DropDownPicker from 'react-native-dropdown-picker';

export type DropDownItem = {
  label: string;
  value: string;
}

type DropDownProps = {
  value:string, 
  setValue: Dispatch<SetStateAction<string>>; // basically a setState function
  options: DropDownItem[];
}

export default function DropDown({value, setValue, options} : DropDownProps) {
  const [open, setOpen] = useState<boolean>(false);

  return (
    <DropDownPicker
      open={open}
      value={value}
      items={options}
      setOpen={setOpen}
      setValue={setValue}
    />
  );
}