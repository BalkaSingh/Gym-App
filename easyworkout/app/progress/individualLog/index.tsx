import { API_HOST } from "@/api.config";
import { useSession } from "@/components/auth/ctx";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import DatePickerWeb from "@/components/ui/DatePickerWeb";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Loading from "@/components/ui/Loading";
import PageHeading from "@/components/ui/PageHeading";
import SingleExercise from "@/components/ui/SingleExercise";
import SingleWorkout from "@/components/ui/SingleWorkout";
import SuccessMessage from "@/components/ui/SuccessMessage";
import { Colors } from "@/constants/Colors";
import { useAuthFetch } from "@/hooks/useAuthFetch";
import { Workout, WorkoutLog } from "@/types/Types";
import { DateTimePickerAndroid, DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { router, useLocalSearchParams } from "expo-router";
import { createElement, useCallback, useEffect, useState } from "react";
import { View, Text, StyleSheet, useColorScheme, Platform } from "react-native";

export default function IndividualLogScreen() {
  const { logId } = useLocalSearchParams();
  const { session } = useSession();
  const [log, setLog] = useState<WorkoutLog | undefined>(undefined);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  const [date, setDate] = useState<Date>(new Date(Date.now()));
  const authFetch = useAuthFetch();
  const colorScheme = useColorScheme();

  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;

  const fetchLog = useCallback(async () => {
    setLoading(true);
    try {
      const response = await authFetch(`${API_HOST}/api/progress/${logId}`, {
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
      
      setLog(data);
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setLoading(false);
    }
  }, [logId, session]);

  useEffect(() => {
    fetchLog();
  }, [fetchLog]);


 
  return (
    <Container>
      <View style={style.timePickerContainer}>
        { loading && <Loading size="large" /> }
        { log?.workout !== undefined && 
          <PageHeading text={log?.workout.name}/>
        }
        <Text style={[style.time, textColor]}>You completed this workout on:</Text>
        <Text style={[style.time, textColor]}>{date.toDateString()}</Text>
        {log?.workout.exercises.map(({ exercise, sets, reps, weight }, index) => (
          <View key={exercise._id} style={{
            width: "100%"
          }}>
            <SingleExercise
              exercise={{ ...exercise, title: `${index + 1} - ${exercise.title}` }}
              sets={sets}
              reps={reps}
              weight={weight}
              onPlusSignClick={() => {router.push(`/workouts/addExerciseToWorkout?exerciseId=${exercise._id}`)}}
            />
          </View>
        ))}
      </View>
    </Container>
  );
 
}

const style = StyleSheet.create({
  timePickerContainer: {
    width: '100%',
    display: "flex",
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
  },
  time: {
    fontSize: 24,
    textAlign: 'center'
  },
  updateDate: {
    display: 'flex',
    flexDirection: 'row',
    gap: 20
  },
  dateInput: {
    fontFamily: 'Outfit'
  },
  lightThemeText: {
    fontFamily: 'Outfit',
    color: Colors.black
  },
  darkThemeText: {
    fontFamily: 'Outfit',
    color: Colors.white
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 15,
    color: "#333",
    textAlign: "center",
  },
  user: {
    fontSize: 16,
    fontFamily: "Outfit",
    textAlign: "center",
    padding: 10
  },
  desc: {
    margin: 10,
    fontFamily: 'Outfit'
  },
  exerciseContainer: {
    padding: 10,
  },
  setsReps: {
    fontSize: 16,
    color: "#555",
    marginTop: 5,
  },
  lightThemeName: {
    color: Colors.light.tint,
    fontWeight: "bold"
  },
  darkThemeName: {
    color: Colors.dark.light,
    fontWeight: "bold"
  },
  errorText: {
    fontSize: 18,
    color: "red",
    textAlign: "center",
    marginTop: 50,
  },
});
