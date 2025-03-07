import PageHeading from "@/components/ui/PageHeading";
import { StyleSheet, View, Text } from "react-native";
import { useSession } from "@/components/auth/ctx";
import { Image } from 'expo-image';
import { useStorageState } from "@/hooks/useStorageState";
import Button from "@/components/ui/Button";
import ReverseButton from "@/components/ui/ReverseButton";
import Container from "@/components/ui/Container";
import { Redirect, router } from "expo-router";
import Loading from '@/components/ui/Loading';
import PlusButton from "@/components/ui/PlusButton";
import { navigate } from "expo-router/build/global-state/routing";

const PlaceholderImage = require('@/assets/images/react-logo.png');

export default function ProfileScreen() {
  const { session, isLoading, signOut } = useSession();
  const [ [usernameIsLoading, storedUsername], setUsername ] = useStorageState('username');
  const [ [profilePicIsLoading, storedProfilePic], setProfilePic ] = useStorageState('profilePic');
  
  
  if (isLoading || usernameIsLoading || profilePicIsLoading) {
    return <Loading size='small' color='white' />;
  }

  // If they are not authenticated, redirect them to the login page
  if (!session) {
      // On web, static rendering will stop here as the user is not authenticated
      // in the headless Node process that the pages are rendered in.
      return <Redirect href="/login" />;
  }

  return (
    <View style={style.container}>
        <View style={style.profile}>
            <View style={style.profileInfo}>
                <Image 
                // If the user has a profile picture, use it. If not, use the placeholder image
                  source={storedProfilePic ? { uri: storedProfilePic } : PlaceholderImage} 
                  style={{ width: 120, height: 120, borderRadius: 100 }} 
                  cachePolicy={'none'}
                />
                <Text style={style.username}>{storedUsername}</Text>
            </View>
            <Button text="Edit Profile" onPress={() => {router.push("/profile/edit")}} />
            <ReverseButton text="Sign Out" onPress={signOut} />
        </View>
        <Text style={style.sectionHeading}>Favorite Workouts</Text>
        <Container>
          <Text>Favorite workouts will be displayed here.</Text>
        </Container>
        <PlusButton onPress={() => {router.push("/profile/createWorkout")}} />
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