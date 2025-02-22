import PageHeading from "@/components/ui/PageHeading";
import { StyleSheet, View } from "react-native";


export default function HomeScreen() {
  return (
    <View style={style.container}>
      <PageHeading text="This is the home page"/>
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
})