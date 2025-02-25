import PageHeading from "@/components/ui/PageHeading";
import { Colors } from "@/constants/Colors";
import { StyleSheet, useColorScheme, View } from "react-native";


export default function HomeScreen() {
  const colorScheme = useColorScheme();

  const background = colorScheme === "light" ? style.lightTheme : style.darkTheme;
  const text = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;

  return (
    <View style={[style.container, background]}>
      <PageHeading styles={text} text="This is the home page"/>
    </View>
  );
}

const style = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 50
  },
  lightTheme: {
    backgroundColor: Colors.light.ghostwhite
  },
  darkTheme: {
    backgroundColor: Colors.dark.oxfordblue
  },
  lightThemeText: {
    color: Colors.black
  },
  darkThemeText: {
    color: Colors.white
  }
})
