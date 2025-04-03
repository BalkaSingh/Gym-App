import { StyleSheet, View, Text, useColorScheme, Platform } from "react-native";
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
import { useAuthFetch } from "@/hooks/useAuthFetch";

const PlaceholderImage = require('@/assets/images/react-logo.png');

// corresponds to the /profile route
export default function ProfileScreen() {
  const [error, setError] = useState<string>("");
  const { session, isLoading, signOut, user } = useSession();
  const [favoriteWorkouts, setFavoriteWorkouts] = useState<Workout[]>([]);

  const colorScheme = useColorScheme();
  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;
  const authFetch = useAuthFetch();

  // Fetch favorite workouts when the session is valid and page is focused
  useFocusEffect(
    useCallback(()=>{
      if (!session) {
        return;
      }
      const fetchFavoriteWorkouts = async () => {
        try {
          const response = await authFetch(`${API_HOST}/api/user/favorites`, {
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
      console.log("favorite workouts", user?.favoriteWorkouts?.map((workout: Workout) => workout.name));
      // if the user has already fetched from their favorite workouts, use them
      if (user?.favoriteWorkouts && user.favoriteWorkouts.length > 0) {
        setFavoriteWorkouts(user.favoriteWorkouts);
        console.log("Favorite workouts state", favoriteWorkouts);
      }
      // otherwise, fetch them from the api
      else {
        fetchFavoriteWorkouts();
      }
    }, [session, setError, user, setFavoriteWorkouts])
  );

  if (isLoading) {
    return <Loading size='small'/>;
  }

  // If they are not authenticated, redirect them to the login page
  if (!session) {
      // On web, static rendering will stop here as the user is not authenticated
      // in the headless Node process that the pages are rendered in.
      return <Redirect href="/login" />;
  }
  
  const Layout = Platform.OS === "web" ? WebLayout : MobileLayout;

  return (
    <Layout user={user} favoriteWorkouts={favoriteWorkouts} textColor={textColor} signOut={signOut} />
  );
}

function MobileLayout({user, favoriteWorkouts, textColor, signOut}: any) {
  return (
    <Container>
        <View style={style.profile}>
            <View style={style.profileInfo}>
                <Image 
                  // If the user has a profile picture, use it. If not, use the placeholder image
                  source={user?.imageUrl ? { uri: user.imageUrl } : PlaceholderImage} 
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

function WebLayout({user, favoriteWorkouts, textColor, signOut}: any) {
  return (
    <section style={style.webContainer}>
      <div style={style.webProfile}>
        <div style={style.profileInfo}>
          <Image 
            // If the user has a profile picture, use it. If not, use the placeholder image
            source={user?.imageUrl ? { uri: user.imageUrl } : PlaceholderImage} 
            style={{ width: 120, height: 120, borderRadius: 100 }} 
            cachePolicy={'none'}
          />
          <Text style={[style.username, textColor]}>{user?.username}</Text>
        </div>
        <Button text="Edit Profile" onPress={() => {router.push("/profile/edit")}} />
        <ReverseButton text="Sign Out" onPress={signOut} />
      </div>
      <div style={style.webFavorites}>
        <div style={style.row}>
          <Text style={[style.sectionHeading, textColor]}>Favorite Workouts</Text>
          <PlusButton onPress={() => {router.push("/profile/createWorkout")}} />
        </div>
        <div style={style.favoritesContainer}>
        {favoriteWorkouts?.length > 0 ? (
            <>
              {favoriteWorkouts.map((workout) =>
                <SingleWorkout key={workout._id} workout={workout} />
              )}
            </>
          ) : (
            <Text>No favorite workouts available.</Text>
          )}

          {/* Fixes the bottom getting cut off a bit */}
          <div style={{ margin: 15 }} />
        </div>
      </div>
    </section>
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
  webContainer: {
    height: '100%',
    display: 'flex',
    flexDirection: 'row',
  },
  profile: {
    display: 'flex',
    width: '100%',
    paddingBottom: 40,
    gap: 10
  },
  webProfile: {
    height: '100%',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    gap: 10,
    margin: 20
  },
  profileInfo: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly'
  },
  row: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  webFavorites: {
    height: '100%',
    flex: 2,
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    margin: 20,
  },
  favoritesContainer: {
    height: '100%',
    overflowY: 'scroll',
    display: 'flex',
    flexDirection: 'column',
    gap: 10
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
