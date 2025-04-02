import { API_HOST } from "@/api.config";
import { useSession } from "@/components/auth/ctx";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import DatePickerWeb from "@/components/ui/DatePickerWeb";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Loading from "@/components/ui/Loading";
import SingleWorkout from "@/components/ui/SingleWorkout";
import SuccessMessage from "@/components/ui/SuccessMessage";
import { Colors } from "@/constants/Colors";
import { useAuthFetch } from "@/hooks/useAuthFetch";
import { Workout, WorkoutLog } from "@/types/Types";
import { DateTimePickerAndroid, DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { useLocalSearchParams } from "expo-router";
import { createElement, useCallback, useEffect, useState } from "react";
import { View, Text, StyleSheet, useColorScheme, Platform } from "react-native";

export default function UpdateWorkoutProgressScreen() {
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
      setDate(new Date(data.completedOn));
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setLoading(false);
    }
  }, [logId, session]);

  useEffect(() => {
    fetchLog();
  }, [fetchLog]);

  const updateProgressionData = async () => {
    const data = {
      newDate: date.toDateString()
    };
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const response = await authFetch(`${API_HOST}/api/progress/update/${log?._id}`, {
        method: "PUT",
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session}`
        },
        body: JSON.stringify(data)
      });
      if (!response.ok) {
        throw new Error("Unable to update log for now");
      }
      setSuccess("Successfully updated workout log");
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
 
  return (
    <Container>
      <View style={style.timePickerContainer}>
        { loading && <Loading size="large" /> }
        { log?.workout !== undefined && <SingleWorkout workout={log.workout}/> }
        <Text style={[style.time, textColor]}>You completed this workout on:</Text>
        <Text style={[style.time, textColor]}>{date.toDateString()}</Text>
        
        {
          Platform.OS === "web" ?
          <DatePickerWeb text="Adjust completion date" date={date} onChange={(e: any) => onChange(null, new Date(e.currentTarget.value))} />
          :
          <Button text="Adjust completion date" onPress={showDatepicker}/>
        }

        <Button text="Update progress data" onPress={updateProgressionData} width="40" />
        { error && <ErrorMessage message={error}/> }
        { success && <SuccessMessage message={success}/> }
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
  }
});
