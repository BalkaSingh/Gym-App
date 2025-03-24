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
import { StyleSheet, Text, View } from "react-native";
import  { DateTimePickerAndroid, DateTimePickerEvent } from '@react-native-community/datetimepicker';
import SuccessMessage from "@/components/ui/SuccessMessage";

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

  const addToProgressionData = async () => {
    const data = {
      workoutId: workoutId,
      completedOn: date
    };
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const response = await fetch(`${API_HOST}/api/progress/create`, {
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
  const onChange = (event: DateTimePickerEvent, selectedDate: Date | undefined) => {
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
      mode: currentMode,
      is24Hour: true,
    });
  };

  const showDatepicker = () => {
    showMode('date');
  };

  const showTimepicker = () => {
    showMode('time');
  };

  useEffect(() => {
    fetchWorkout();
  }, [fetchWorkout]); 

  return (
    <Container>
      <View style={style.timePickerContainer}>
        { loading && <Loading size="large" color="#000000"/> }
        { workout !== undefined && <SingleWorkout workout={workout}/> }
        <Text style={style.time}>You completed this workout on:</Text>
        <Text style={style.time}>{date.toLocaleString()}</Text>
        <Button text="Adjust completion date" onPress={showDatepicker}/>
        <Button text="Adjust completion time" onPress={showTimepicker}/>
        <Button text="Add to progression data" onPress={addToProgressionData} />
        { error && <ErrorMessage message={error}/> }
        { success && <SuccessMessage message={success}/> }
      </View>
    </Container>
  );
}

const style = StyleSheet.create({
  timePickerContainer: {
    display: "flex",
    gap: 10,
  },
  time: {
    fontSize: 24,
    textAlign: 'center'
  }
});