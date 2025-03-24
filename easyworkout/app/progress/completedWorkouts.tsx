import { API_HOST } from "@/api.config";
import { useSession } from "@/components/auth/ctx";
import Container from "@/components/ui/Container";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Loading from "@/components/ui/Loading";
import PageHeading from "@/components/ui/PageHeading";
import SingleWorkout from "@/components/ui/SingleWorkout";
import { WorkoutLog } from "@/types/Types";
import { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

export default function CompletedWorkoutsScreen() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const { session } = useSession();

  const getCompletedWorkouts = useCallback( async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_HOST}/api/progress/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session}`
        },
      });
      if (!response.ok) {
        throw new Error("Please try again later");
      }
      const data = await response.json();
      setLogs(data);
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    getCompletedWorkouts();
  }, [getCompletedWorkouts]);

  return (
    <Container>
      <PageHeading text="Completed workouts"/>
        { loading && <Loading size="large" color="#000000"/>}
        { error && <ErrorMessage message={error} />}
        <View style={style.containerWorkouts}>
          { logs.length > 0 && logs.map((log, key) => {
            return (
              <View style={style.logContainer}>
                <Text style={style.completedOn}>Completed on: {new Date(log.completedOn).toDateString()}</Text>
                <SingleWorkout workout={log.workout} key={key} />
              </View>
            ); 
          })}
        </View>
    </Container>
  );
}

const style = StyleSheet.create({
  containerWorkouts: {
    marginTop: 20
  },
  logContainer: {
    display: 'flex',
    marginVertical: 20
  },
  completedOn: {
    fontSize: 18,
    fontWeight: 'bold'
  }
});