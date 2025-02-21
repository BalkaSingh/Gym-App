import PageHeading from "@/components/ui/PageHeading";
import { StyleSheet, View, Text } from "react-native";
import { useSession } from "@/components/auth/ctx";


export default function HomeScreen() {
  const { signOut } = useSession();
  return (
    <View style={style.container}>
      <PageHeading text="This is the home page"/>
      <Text
        onPress={() => {
          signOut();
        }}>
        Sign Out
      </Text>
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