import { StyleSheet, View, Text, useColorScheme } from "react-native";
import { useSession } from "@/components/auth/ctx";
import { Image } from 'expo-image';
import Button from "@/components/ui/Button";
import ReverseButton from "@/components/ui/ReverseButton";
import Container from "@/components/ui/Container";
import { Redirect, router, useFocusEffect } from "expo-router";
import Loading from '@/components/ui/Loading';
import PlusButton from "@/components/ui/PlusButton";
import { Colors } from "@/constants/Colors";
import { useCallback, useState} from "react";
import { API_HOST } from "@/api.config";
import SingleWorkout from "@/components/ui/SingleWorkout";
import { Workout } from "@/types/Types";

const PlaceholderImage = require('@/assets/images/react-logo.png');

// corresponds to the /profile route
export default function ProfileScreen() {
  const [error, setError] = useState<string>("");
  const { session, isLoading, signOut, user } = useSession();
  const [favoriteWorkouts, setFavoriteWorkouts] = useState<Workout[]>([]);

  const colorScheme = useColorScheme();
  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;

  // Fetch favorite workouts when the session is valid and page is focused
  useFocusEffect(
    useCallback(()=>{
      if (!session) {
        return;
      }
      const fetchFavoriteWorkouts = async () => {
        try {
          const response = await fetch(`${API_HOST}/api/user/favorites`, {
            headers: {
              Authorization: `Bearer ${session}`,
            },
          });
  
          if (!response.ok) {
            throw new Error("No favorite workouts for now :(");
          }
  
          const data = await response.json();
          // the response is an array of workouts sotred in the data property
          setFavoriteWorkouts(data.data); 
        } catch (err) {
          setError((err as Error).message);
        }
      };
      // if the user has already fetched their favorite workouts use them
      if (user?.favoriteWorkouts && user?.favoriteWorkouts.length > 0) {
        setFavoriteWorkouts(user.favoriteWorkouts);
      }
      // otherwise fetch them from API
      else {
        fetchFavoriteWorkouts();
      }
    }, [session, setError, setFavoriteWorkouts, user])
  );

  if (isLoading) {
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
                  source={user?.profilePic ? { uri: user.profilePic } : PlaceholderImage} 
                  style={{ width: 120, height: 120, borderRadius: 100 }} 
                  cachePolicy={'none'}
                />
                <Text style={[style.username, textColor]}>{user?.username}</Text>
            </View>
            <Button text="Edit Profile" onPress={() => {router.push("/profile/edit")}} />
            <ReverseButton text="Sign Out" onPress={signOut} />
        </View>
        <View style={style.row}>
          <Text style={[style.sectionHeading, textColor]}>Favorite Workouts</Text>
          <PlusButton onPress={() => {router.push("/profile/createWorkout")}} />
        </View>
        <View>
          {favoriteWorkouts?.length > 0 ? (
            <View>
              {favoriteWorkouts.map((workout) =>
                <SingleWorkout key={workout._id} workout={workout} />
              )}
            </View>
          ) : (
            <Text>No favorite workouts available.</Text>
          )}
        </View>
        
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
    justifyContent: 'space-around',
    
  },
  row: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  username: {
    display: 'flex',
    fontSize: 25,
    fontWeight: 'bold',
    fontFamily: 'Outfit'
  },
  sectionHeading: {
    display: 'flex',
    fontSize: 20,
    fontWeight: 'bold',
    fontFamily: 'Satoshi'
  },
  lightThemeText: {
    color: Colors.black
  },
  darkThemeText: {
    color: Colors.white
  },
  errorText: {
    color: 'red',
    marginBottom: 10,
  }
});
