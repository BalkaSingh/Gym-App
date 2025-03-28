import { useCallback, useState } from "react";
import { StyleSheet, View, Text } from "react-native";
import { Redirect, useFocusEffect, useRouter } from "expo-router";
import PageHeading from "@/components/ui/PageHeading";
import SingleWorkout from "@/components/ui/SingleWorkout";
import Loading from "@/components/ui/Loading";
import PlusButton from "@/components/ui/PlusButton";
import { API_HOST } from "@/api.config";
import { Workout } from "@/types/Types";
import Container from "@/components/ui/Container";
import { useSession } from "@/components/auth/ctx";
import { useAuthFetch } from "@/hooks/useAuthFetch";

// corresponds to the /workouts route
export default function WorkoutPage() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const router = useRouter();
  const { session } = useSession();
  const authFetch = useAuthFetch();

  
  // use useFocusEffect instead of useEffect to fetch workouts when the page is focused
  // on the web, this is basically the same as useEffect
  useFocusEffect(
    useCallback(() => {
      // don't waste a fetch if there is no session
      if (!session) {
        return;
      }
      const fetchWorkouts = async () => {
        setLoading(true);
        try {
          const response = await authFetch(`${API_HOST}/api/workouts/`, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${session}`
            },
          });
          
          if (!response.ok) {
            throw new Error("Failed to fetch workouts.");
          }
          
          const data = await response.json();
          setWorkouts(data);
        } catch (err) {
          setError((err as Error).message);
        } finally {
          setLoading(false);
        }
      };

      fetchWorkouts();

      // cleanup
      return () => {
        setError("");
        setLoading(false);
      };
    }, [authFetch, session]) // session as a dependency so that it works if you change users
  );

  // If they are not authenticated, redirect them to the login page
  if (!session) {
      // On web, static rendering will stop here as the user is not authenticated
      // in the headless Node process that the pages are rendered in.
      return <Redirect href="/login" />;
  }

  if (loading) {
    return <Loading size="large" color="#000000" />;
  }

  return (
    <Container>
      <View style={styles.container}>
        <View style={styles.row}>
          <PageHeading text="Workouts" />
          <PlusButton onPress={() => router.push("/profile/createWorkout")} />
        </View>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        <View style={styles.workoutsContainer}>
          {workouts.map((workout) => (
            <SingleWorkout key={workout._id} workout={workout} />
          ))}
        </View>
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    
    alignItems: "center",
    justifyContent: "center",
  },
  workoutsContainer: {
    width: "100%",
    alignItems: "center",
    gap: 20,
  },
  errorText: {
    color: "red",
    marginBottom: 10,
  },
  row: {
    width: "100%",
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 30
  }
});

