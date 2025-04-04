import { API_HOST } from "@/api.config";
import { useSession } from "@/components/auth/ctx";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import DatePickerWeb from "@/components/ui/DatePickerWeb";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Loading from "@/components/ui/Loading";
import PageHeading from "@/components/ui/PageHeading";
import ReverseButton from "@/components/ui/ReverseButton";
import SingleWorkout from "@/components/ui/SingleWorkout";
import SuccessMessage from "@/components/ui/SuccessMessage";
import { Colors } from "@/constants/Colors";
import { useAuthFetch } from "@/hooks/useAuthFetch";
import { WorkoutLog } from "@/types/Types";
import { DateTimePickerAndroid, DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Platform, StyleSheet, Text, View, useColorScheme } from "react-native";

export default function CompletedWorkoutsScreen() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [startDate, setStartDate] = useState<Date>(new Date(Date.now()));
  const [endDate, setEndDate] = useState<Date>(new Date(Date.now()));
  const { session } = useSession();
  const authFetch = useAuthFetch();
  const colorScheme = useColorScheme();

  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;

  const getCompletedWorkouts = useCallback( async () => {
    setLoading(true);
    try {
      const response = await authFetch(`${API_HOST}/api/progress/`, {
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

  const deleteLogEntry = async (logId: string) => {
    try {
      const res = await authFetch(`${API_HOST}/api/progress/delete/${logId}/`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${session}`
        }
      });
      if (!res.ok) 
        throw new Error("Cannot delete workout, try again later");
      setLogs(prev => prev.filter(log => log._id != logId));
      setSuccess("Successfully deleted log entry");
    } catch (error) {
      setError((error as Error).message);
    } 
  }

  const onUpdateLogEntry = (logId: string) => {
    router.push(`/progress/updateWorkoutProgress?logId=${logId}`);
  }

  const getWorkoutsInBetweenDates = async () => {
    setError("");
    setLoading(true);
    try {
      if (startDate > endDate) {
        throw new Error("Start date must be before or on the day of the end date");
      }
      const body = {
        begin: startDate,
        end: endDate
      };
      const response = await authFetch(`${API_HOST}/api/progress/between`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session}`
        },
        body: JSON.stringify(body)
      });
      if (!response.ok) {
        throw new Error("Unable to fetch workouts between these dates, try again later");
      }
      const data = await response.json();
      setLogs(data);
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const onStartChange = (event: DateTimePickerEvent | null, selectedDate: Date | undefined) => {
    let currentDate = selectedDate;
    if (currentDate === undefined) {
      currentDate = new Date(Date.now());
    }
    setStartDate(currentDate);
  };

  const onEndChange = (event: DateTimePickerEvent | null, selectedDate: Date | undefined) => {
    let currentDate = selectedDate;
    if (currentDate === undefined) {
      currentDate = new Date(Date.now());
    }
    setEndDate(currentDate);
  };

  const showStartMode = (currentMode: 'date' | 'time') => {
    DateTimePickerAndroid.open({
      value: startDate,
      onChange: onStartChange,
      mode: 'date',
      is24Hour: true,
    });
  };

  const showEndMode = (currentMode: 'date' | 'time') => {
    DateTimePickerAndroid.open({
      value: endDate,
      onChange: onEndChange,
      mode: 'date',
      is24Hour: true,
    });
  };

  const showStartDatepicker = () => {
    showStartMode('date');
  };

  const showEndDatepicker = () => {
    showEndMode('date');
  };

  useFocusEffect(useCallback(() => {
    getCompletedWorkouts();
  }, [getCompletedWorkouts]));

  useEffect(() => {
    getCompletedWorkouts();
  }, [getCompletedWorkouts]);

  return (
    <Container>
      <PageHeading text="Completed workouts"/>
        <View style={{
          marginTop: 20,
          display: 'flex',
          alignItems: 'center',
          gap: 20
        }}>
          {
            Platform.OS === "web" ?
            <>
              <DatePickerWeb text={`Start date: ${startDate.toDateString()}`} date={startDate} onChange={(e: any) => onStartChange(null, new Date(e.currentTarget.value))} />
              <DatePickerWeb text={`End date: ${endDate.toDateString()}`} date={endDate} onChange={(e: any) => onEndChange(null, new Date(e.currentTarget.value))} />
            </>
            :
            <>
              <ReverseButton text={`Start date: ${startDate.toDateString()}`} onPress={showStartDatepicker} />
              <ReverseButton text={`End date: ${endDate.toDateString()}`} onPress={showEndDatepicker} />
            </>
          }
          <Button text="Find by dates" onPress={getWorkoutsInBetweenDates} width="40" />
          { error && <ErrorMessage message={error} /> }
          { success && <SuccessMessage message={success} /> }
        </View>
        { loading && <Loading size="large" />}
        <View style={style.containerWorkouts}>
          { logs.length > 0 && logs.map((log) => {
            return (
              <View key={log._id} style={style.logContainer}>
                <Text style={[style.completedOn, textColor]}>Completed on: {new Date(log.completedOn).toDateString()}</Text>
                {
                  log.workout && 
                  <SingleWorkout 
                    workout={log.workout} 
                    showRemoveEntry={true}
                    onRemoveEntry={() => deleteLogEntry(log._id)}
                    showUpdateLog={true}
                    onUpdateLog={() => onUpdateLogEntry(log._id)}
                    showOptions={false}
                    showLikeButton={false}
                    showLogOnly={true}
                    onShowLogOnly={() => router.push(`/progress/individualLog?logId=${log._id}`)}
                  />
                }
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
    marginVertical: 20,
    gap: 10
  },
  completedOn: {
    fontSize: 18,
    fontWeight: 'bold'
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
