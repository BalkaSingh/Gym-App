import { StyleSheet, View, Text, Alert } from "react-native";
import { useSession } from "@/components/auth/ctx";
import { Image } from 'expo-image';
import { useStorageState } from "@/hooks/useStorageState";
import Button from "@/components/ui/Button";
import ReverseButton from "@/components/ui/ReverseButton";
import Container from "@/components/ui/Container";
import { Redirect, router, useFocusEffect } from "expo-router";
import Loading from '@/components/ui/Loading';
import PlusButton from "@/components/ui/PlusButton";
import { useCallback, useEffect, useState} from "react";
import { API_HOST } from "@/api.config";
import SingleWorkout from "@/components/ui/SingleWorkout";
import { Workout } from "@/constants/Workout";

const PlaceholderImage = require('@/assets/images/react-logo.png');

export default function ProfileScreen() {
  const { session, isLoading, signOut } = useSession();
  const [ [usernameIsLoading, storedUsername], setUsername ] = useStorageState('username');
  const [ [profilePicIsLoading, storedProfilePic], setProfilePic ] = useStorageState('profilePic');
  const [error, setError] = useStorageState("");
  const [favoriteWorkouts, setFavoriteWorkouts] = useState<Workout[]>([]);

  
  // Fetch favorite workouts when the session is valid
  useFocusEffect(
    useCallback(()=>{
      const fetchFavoriteWorkouts = async () => {
        try {
          const response = await fetch(`${API_HOST}/user/favorites`, {
            headers: {
              Authorization: `Bearer ${session}`,
            },
          });
  
          if (!response.ok) {
            throw new Error("No favorite workouts for now :(");
          }
  
          const data = await response.json();
          setFavoriteWorkouts(data.data); 
        } catch (err) {
          setError((err as Error).message);
        }
      };
  
      fetchFavoriteWorkouts();
    }, [session, setError, setFavoriteWorkouts])
  );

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
    <Container>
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
        <View>
          {favoriteWorkouts?.length > 0 ? (
            <View>
              {favoriteWorkouts.map((workout) =>
                <SingleWorkout key={workout?._id} workout={workout} />
              )}
            </View>
          ) : (
            <Text>No favorite workouts available.</Text>
          )}
        </View>
        <PlusButton onPress={() => {router.push("/profile/createWorkout")}} />
    </Container>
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
  },
  errorText: {
    color: 'red',
    marginBottom: 10,
  },
  
})