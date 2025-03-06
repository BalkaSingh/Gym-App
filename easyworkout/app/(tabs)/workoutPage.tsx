import { useEffect, useState } from "react";
import { StyleSheet, View, Text } from "react-native";
import { Redirect, useRouter } from "expo-router";
import PageHeading from "@/components/ui/PageHeading";
import SingleWorkout from "@/components/ui/SingleWorkout";
import Loading from "@/components/ui/Loading";
import PlusButton from "@/components/ui/PlusButton";
import { API_HOST } from "@/api.config";
import { Workout } from "@/constants/Workout";
import Container from "@/components/ui/Container";
import { useSession } from "@/components/auth/ctx";

export default function WorkoutPage() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const router = useRouter();
  const { session } = useSession();

  
  useEffect(() => {
    (async () => {
      try {
        const response = await fetch(`${API_HOST}/api/workouts/`, {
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
    })();
  }, []);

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
        <PageHeading text="Workouts" />
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        <View style={styles.workoutsContainer}>
          {workouts.map((workout) => (
            <SingleWorkout key={workout._id} workout={workout} />
          ))}
        </View>
      </View>
      <PlusButton onPress={() => router.push("/profile/createWorkout")} />
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    padding: 20,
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
});

