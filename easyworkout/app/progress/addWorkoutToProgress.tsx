import { API_HOST } from "@/api.config";
import { useSession } from "@/components/auth/ctx";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Loading from "@/components/ui/Loading";
import SingleWorkout from "@/components/ui/SingleWorkout";
import { Workout } from "@/types/Types";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Platform, StyleSheet, Text, useColorScheme, View } from "react-native";
import  { DateTimePickerAndroid, DateTimePickerEvent } from '@react-native-community/datetimepicker';
import SuccessMessage from "@/components/ui/SuccessMessage";
import { useAuthFetch } from "@/hooks/useAuthFetch";
import { Colors } from "@/constants/Colors";
import DatePickerWeb from "@/components/ui/DatePickerWeb";

export default function AddWorkoutToProgressScreen() {
  const { workoutId } = useLocalSearchParams();
  const { session } = useSession();
  const [workout, setWorkout] = useState<Workout | undefined>(undefined);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  const [date, setDate] = useState<Date>(
    new Date(Date.now())
  );
  const authFetch = useAuthFetch();
  const colorScheme = useColorScheme();
  
  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;

  const fetchWorkout = useCallback(async () => {
    setLoading(true);
    try {
      const response = await authFetch(`${API_HOST}/api/workouts/workout/${workoutId}`, {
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

  const addToProgressionData = async () => {
    const data = {
      workoutId: workoutId,
      completedOn: date.toDateString()
    };
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const response = await authFetch(`${API_HOST}/api/progress/create`, {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session}`
        },
        body: JSON.stringify(data)
      });
      if (!response.ok) {
        throw new Error("Unable to log progression for now");
      }
      setSuccess("Successfully added to workout log");
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setLoading(false);
    }
  }

  // https://github.com/react-native-datetimepicker/datetimepicker
  const onChange = (event: DateTimePickerEvent | null, selectedDate: Date | undefined) => {
    let currentDate = selectedDate;
    if (currentDate === undefined) {
      currentDate = new Date(Date.now());
    }
    setDate(currentDate);
  };

  const showMode = (currentMode: 'date' | 'time') => {
    DateTimePickerAndroid.open({
      value: date,
      onChange,
      mode: 'date',
      is24Hour: true,
    });
  };

  const showDatepicker = () => {
    showMode('date');
  };

  useEffect(() => {
    fetchWorkout();
  }, [fetchWorkout]); 

  return (
    <Container>
      <View style={style.timePickerContainer}>
        { loading && <Loading size="large" /> }
        { workout !== undefined && <SingleWorkout workout={workout}/> }
        <Text style={[style.time, textColor]}>You completed this workout on:</Text>
        <Text style={[style.time, textColor]}>{date.toDateString()}</Text>
        {
          Platform.OS === "web" ?
          <DatePickerWeb text="Adjust completion date" date={date} onChange={(e: any) => onChange(null, new Date(e.currentTarget.value))} />
          :
          <Button text="Adjust completion date" onPress={showDatepicker}/>
        }
        <Button text="Add to progression data" onPress={addToProgressionData} width="40" />
        { error && <ErrorMessage message={error}/> }
        { success && <SuccessMessage message={success}/> }
      </View>
    </Container>
  );
}

const style = StyleSheet.create({
  timePickerContainer: {
    display: "flex",
    alignItems: 'center',
    gap: 20,
  },
  time: {
    fontSize: 24,
    textAlign: 'center'
  },
  lightThemeText: {
    color: Colors.black,
    fontFamily: 'Outfit'
  },
  darkThemeText: {
    color: Colors.white,
    fontFamily: 'Outfit'
  }
});
