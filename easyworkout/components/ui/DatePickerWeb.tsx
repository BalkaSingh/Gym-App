import { Colors } from "@/constants/Colors";
import { StyleSheet, Text, useColorScheme } from "react-native";

export default function DatePickerWeb({text, date, onChange}: {text: string, date: Date, onChange: any}) {
  const colorScheme = useColorScheme();
  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;

  return (
    <div style={style.updateDate}>
      <Text style={[textColor, { fontSize: 20, fontWeight: 'bold' }]}>{text}</Text>
      <input type="date" value={date.toISOString().split("T")[0]} onInput={onChange} style={style.dateInput} />
    </div>
  )
}

const style = StyleSheet.create({
  updateDate: {
    display: 'flex',
    flexDirection: 'row',
    gap: 20
  },
  dateInput: {
    fontFamily: 'Outfit'
  },
  lightThemeText: {
    fontFamily: 'Outfit',
    color: Colors.black
  },
  darkThemeText: {
    fontFamily: 'Outfit',
    color: Colors.white
  }
});
