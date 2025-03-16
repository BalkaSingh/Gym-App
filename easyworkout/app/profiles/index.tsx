import { useLocalSearchParams } from "expo-router";
import { StyleSheet, View } from "react-native";
import Container from "@/components/ui/Container";
import { useEffect, useState } from "react";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { API_HOST } from "@/api.config";
import { Workout } from "@/types/Types";
import { Image } from "expo-image";
import Loading from "@/components/ui/Loading";
import SingleWorkout from "@/components/ui/SingleWorkout";
import PageHeading from "@/components/ui/PageHeading";

const PlaceholderImage = require('@/assets/images/react-logo.png');

// corresponds to /profiles?userId
export default function AnotherUserProfile() {
  // get the userId from the URL
  const { userId } = useLocalSearchParams(); 
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [pfp, setPfp] = useState<string>("");
  const [uname, setUname] = useState<string>("");
  const [workouts, setWorkouts] = useState<Workout[]>([]);

  // fetch the user profile from the API
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
       const resp = await fetch(`${API_HOST}/api/workouts/user/${userId}`);
       if (!resp.ok){
        throw new Error("Failed to fetch user profile");
       }
       const data = await resp.json();
       setPfp(data.pfp);
       setUname(data.username);
       setWorkouts(data.workouts);
      } catch (error){
        setError((error as Error).message)
      } finally{
        setLoading(false);
      }
    })();
  }, [userId]);

  return (
    <Container>
      { loading && <Loading size="large" color="#000000"/>}
      {
        !loading && error ? <ErrorMessage message={error} /> : (     
          <View style={style.profileInfo}>
            <Image 
              // If the user has a profile picture, use it. If not, use the placeholder image
              source={pfp ? { uri: pfp } : PlaceholderImage} 
              style={{ width: 120, height: 120, borderRadius: 100 }} 
              cachePolicy={'none'}
            />
            <PageHeading text={uname} ></PageHeading>
            {workouts.map((w) => {
              return <SingleWorkout workout={w} key={w._id} showViewProfile={false}/>
            })}
          </View>
        )
      }
    </Container>
  )
}

const style = StyleSheet.create({
  profileInfo: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  username: {
    fontSize: 32,
    marginVertical: 10,
    fontWeight: 'bold'
  }
})
