import { StyleSheet, View, Text } from "react-native";
import { useSession } from "@/components/auth/ctx";
import { Image } from 'expo-image';
import { useStorageState } from "@/hooks/useStorageState";
import Button from "@/components/ui/Button";
import ReverseButton from "@/components/ui/ReverseButton";
import Container from "@/components/ui/Container";
import { Redirect, router, useFocusEffect } from "expo-router";
import Loading from '@/components/ui/Loading';
import PlusButton from "@/components/ui/PlusButton";
import { useCallback, useEffect} from "react";
import { API_HOST } from "@/api.config";
import SingleWorkout from "@/components/ui/SingleWorkout";
import { Workout } from "@/constants/Workout";

const PlaceholderImage = require('@/assets/images/react-logo.png');

export default function ProfileScreen() {
  const { session, isLoading, signOut } = useSession();
  const [ [usernameIsLoading, storedUsername], setUsername ] = useStorageState('username');
  const [ [profilePicIsLoading, storedProfilePic], setProfilePic ] = useStorageState('profilePic');
  const [error, setError] = useStorageState("");
  const [favoriteWorkouts, setFavoriteWorkouts] = useStorageState("favoriteWorkouts");

  // Add a SingleWorkoutProp checker
  const isValidWorkout = (workout: any): workout is Workout => {
    return workout && typeof workout._id === 'string' && workout.exercises && Array.isArray(workout.exercises);
  };
  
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
            throw new Error("Error fetching favorite workouts.");
          }
  
          const data = await response.json();
          setFavoriteWorkouts(data.data);  // Store the fetched workouts in storage
        } catch (err) {
          setError((err as Error).message);
        }
      };
  
      fetchFavoriteWorkouts();
    }, [session, setFavoriteWorkouts])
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
    <View style={style.container}>
        <View style={style.profile}>
            <View style={style.profileInfo}>
                <Image 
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
          {error ? (
            <Text style={style.errorText}>{error}</Text>
          ) : favoriteWorkouts?.length > 0 ? (
            <View style={style.workoutsContainer}>
              {favoriteWorkouts.map((workout) =>
                isValidWorkout(workout) ? (
                  <SingleWorkout key={workout._id} workout={workout} />
                ) : (
                  <Text>Invalid workout data.</Text>
                )
              )}
            </View>
          ) : (
            <Text>No favorite workouts available.</Text>
          )}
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
  },
  errorText: {
    color: 'red',
    marginBottom: 10,
  },
  workoutsContainer: {
    marginVertical: 25,
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
})