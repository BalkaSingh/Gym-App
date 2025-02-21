import PageHeading from "@/components/ui/PageHeading";
import { StyleSheet, View, Text } from "react-native";
import { useSession } from "@/components/auth/ctx";
import { Image } from 'expo-image';
import { useStorageState } from "@/hooks/useStorageState";
import Button from "@/components/ui/Button";
import ReverseButton from "@/components/ui/ReverseButton";
import Container from "@/components/ui/Container";
import { routeToScreen } from "expo-router/build/useScreens";
import { navigate } from "expo-router/build/global-state/routing";
import { router } from "expo-router";

const PlaceholderImage = require('@/assets/images/react-logo.png');

export default function ProfileScreen() {
  const { signOut } = useSession();

  const token = useSession().session;
  const [ [usernameIsLoading, storedUsername], setUsername ] = useStorageState('username');

  return (
    <View style={style.container}>
        <View style={style.profile}>
            <View style={style.profileInfo}>
                <Image source={PlaceholderImage} style={{ width: 120, height: 120 }} />
                <Text style={style.username}>{storedUsername}</Text>
            </View>
            <Button text="Edit Profile" onPress={() => {router.push("/profile/edit")}} />
            <ReverseButton text="Sign Out" onPress={signOut} />
        </View>
        <Text style={style.sectionHeading}>Favorite Workouts</Text>
        <Container>
          <Text>Favorite workouts will be displayed here.</Text>
        </Container>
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
    padding: 50
  },
  profile: {
    display: 'flex',
    width: '100%',
    paddingBottom: 40,
    gap: 10,
    
  },
  profileInfo: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    
  },
  username: {
    display: 'flex',
    fontSize: 25,
    fontWeight: 'bold',
  },
  sectionHeading: {
    display: 'flex',
    fontSize: 20,
    fontWeight: 'bold',
  }
})