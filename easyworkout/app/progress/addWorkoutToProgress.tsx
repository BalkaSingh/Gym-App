import { API_HOST } from "@/api.config";
import { useSession } from "@/components/auth/ctx";
import Container from "@/components/ui/Container";
import ErrorMessage from "@/components/ui/ErrorMessage";
import SingleWorkout from "@/components/ui/SingleWorkout";
import { Workout } from "@/types/Types";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";

export default function AddWorkoutToProgressScreen() {
  const { workoutId } = useLocalSearchParams();
  const { session } = useSession();
  const [workout, setWorkout] = useState<Workout | undefined>(undefined);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const fetchWorkout = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_HOST}/api/workouts/workout/${workoutId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session}`
        },
      });
      if (!response.ok) {
        throw new Error("Failed to fetch workout");
      }
      const data = await response.json();
      setWorkout(data);
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setLoading(false);
    }
  }, [session, workoutId]);

  useEffect(() => {
    fetchWorkout();
  }, [fetchWorkout]); 

  return (
    <Container>
      { error && <ErrorMessage message={error}/> }
      { workout !== undefined && <SingleWorkout workout={workout}/> }
    </Container>
  );
}