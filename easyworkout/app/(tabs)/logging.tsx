import { API_HOST } from "@/api.config";
import { useSession } from "@/components/auth/ctx";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Loading from "@/components/ui/Loading";
import PageHeading from "@/components/ui/PageHeading";
import SingleWorkout from "@/components/ui/SingleWorkout";
import { useAuthFetch } from "@/hooks/useAuthFetch";
import { Workout } from "@/types/Types";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";

export default function LoggingScreen() {
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [favouriteWorkouts, setFavouriteWorkouts] = useState<Workout[]>([]);
  const { session } = useSession();
  const authFetch = useAuthFetch();
  
  // source: https://codingnomads.com/handle-multiple-fetch-requests-javascript-promise-all
  const fetchWorkoutsAndFavouriteWorkouts = () => {
    const promiseForFetchingWorkouts = authFetch(`${API_HOST}/api/workouts`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${session}`
      },
    });
    
    const promiseForFetchingFavouriteWorkouts = authFetch(`${API_HOST}/api/user/favorites`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${session}`
      },
    });
    
    setLoading(true);
    Promise.all([promiseForFetchingWorkouts, promiseForFetchingFavouriteWorkouts])
      .then(responses => {
        return Promise.all(responses.map(response => response.json()))
      })
      .then(jsons => {
        setWorkouts(jsons[0]);
        setFavouriteWorkouts(jsons[1].data);
      })
      .catch(error => {
        setError((error as Error).message);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useFocusEffect(useCallback(fetchWorkoutsAndFavouriteWorkouts, [session]));

  if (error) {
    return <ErrorMessage message={error} />
  }

  return (
    <Container>
      <View style={style.loggingSection}>
        <PageHeading text="Your workouts" />
        <View style={{ 
          marginVertical: 20,
          display: 'flex',
          alignItems: 'center',
          gap: 20 
        }}>
          <Button text="View completed workouts" onPress={() => router.push("/progress/completedWorkouts")} width="40" />
          <Button text="View progression data" onPress={() => router.push("/progress/progressionData")} width="40"/>
        </View>
        {
            workouts && workouts.length > 0 && workouts.map((workout, key) => {
              return <SingleWorkout 
                key={key} workout={workout} 
                showAddToLog={true} 
                onAddToLog={() => router.push(`/progress/addWorkoutToProgress?workoutId=${workout._id}`)} 
              />
            })
        }
      </View>
      
      <View style={style.loggingSection}>
        {
            favouriteWorkouts.length > 0 && favouriteWorkouts.map((workout, key) => {
              return <SingleWorkout 
                key={key} workout={workout} 
                showAddToLog={true} 
                onAddToLog={() => router.push(`/progress/addWorkoutToProgress?workoutId=${workout._id}`)} 
              />
            })
        }
      </View>
    </Container>
  );
}

const style = StyleSheet.create({
  loggingSection: {
    marginVertical: 10
  }
});
