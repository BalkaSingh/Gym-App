import { View, Text, ScrollView, StyleSheet, Linking } from "react-native";
import { useLocalSearchParams } from "expo-router";
import Button from "../../components/ui/Button";
import SingleWorkoutPage from "@/components/ui/SingleWorkoutPage";
import { Workout } from "@/constants/Workout";
import { useEffect, useState } from "react";
import { API_HOST } from "@/api.config";
import { useSession } from "@/components/auth/ctx";
import Loading from "@/components/ui/Loading";

export default function WorkoutScreen() {
  const { id } = useLocalSearchParams();
  const { session } = useSession();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const fetchWorkouts = async () => {
      try {
        // Fetch all workouts for the user
        const response = await fetch(`${API_HOST}/api/workouts/`, {
          headers: {
            Authorization: `Bearer ${session}`,
          },
        });

        if (!response.ok) {
          throw new Error("Error fetching workouts.");
        }

        const data = await response.json();

        // Find the workout with the matching ID
        const matchingWorkout = data.find((w: Workout) => w._id === id);

        if (!matchingWorkout) {
          throw new Error(`Workout with ID ${id} not found.`);
        }

        console.log(matchingWorkout.exercises);

        setWorkout(matchingWorkout);
      } catch (err) {
        console.error("Error fetching workouts:", err);
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };

    fetchWorkouts();
  }, [id, session]);

  if (loading) {
    return <Loading size="large" color="#000000" />;
  }

  if (error) {
    return <Text style={styles.errorText}>{error}</Text>;
  }

  if (!workout) {
    return <Text style={styles.errorText}>Workout not found. ID: {id}</Text>;
  }

  return <SingleWorkoutPage name={workout.name} description={workout.description} user={workout.user} exercises={workout.exercises} />;
}

const styles = StyleSheet.create({
  errorText: {
    fontSize: 18,
    color: "red",
    textAlign: "center",
    marginTop: 50,
  },
});