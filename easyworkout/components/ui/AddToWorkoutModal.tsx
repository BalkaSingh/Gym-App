import { Exercise } from "@/app/(tabs)/exercises"
import { Workout } from "@/app/(tabs)/exercises";
import { View, Text, StyleSheet, useColorScheme } from "react-native";
import Button from "./Button";
import { useForm } from "react-hook-form";
import FormInput from "./FormInput";
import { useEffect, useState } from "react";
import SuccessMessage from "./SuccessMessage";
import ErrorMessage from "./ErrorMessage";
import Loading from "./Loading";
import { ScrollView } from "react-native";
import AntDesign from '@expo/vector-icons/AntDesign';
import { API_HOST } from "@/api.config";
import { useSession } from "../auth/ctx";
import Container from "./Container";
import PageHeading from "./PageHeading";
import { Colors } from "@/constants/Colors";
import { useAuthFetch } from "@/hooks/useAuthFetch";

type Props = {
  selectedExercise?: Exercise;
  onCancel: () => void;
}

type AddExerciseToWorkoutFormData = {
  sets: number;
  reps: number;
  weight: number;
}

// This component is the modal that appears when the user clicks on the Plus button to add an exercise to a workout
export default function AddToWorkoutModal({selectedExercise, onCancel }: Props) {
  const { session } = useSession();
  const authFetch = useAuthFetch();
  useEffect(() => {
    (async () => {
      try {
        const response: any = await authFetch(`${API_HOST}/api/workouts/`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session}`
          }
        })
        if (!response.ok) {
          throw new Error(response.message);
        }
        const data = await response.json();
        setWorkouts(data);
      } catch (error) {
        setError((error as Error).message);
      } finally {
        setLoading(false);
      }
    })();
  }, [authFetch, selectedExercise, session]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | undefined>(undefined); 
  const colorScheme = useColorScheme();

  const backColor = colorScheme === "light" ? "black" : "white";
  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;

  const { control, handleSubmit, reset } = useForm<AddExerciseToWorkoutFormData>({
    defaultValues: {
      sets: 0,
      reps: 0,
      weight: 0
    },
  });

  // Handles the submission of the form
  const addExerciseToWorkout = async (data: AddExerciseToWorkoutFormData) => {
    setSuccess("");
    setError("");
    try {
      if (selectedWorkout === undefined) {
        throw new Error("Please select a workout");
      }
      if (data.sets <= 0 || data.reps <= 0 || data.weight <= 0) {
        throw new Error("Please ensure you have weights, sets and reps");
      }
      setLoading(true);
      const requestData = {
        exercise: {
          exercise: selectedExercise?._id,
          sets: data.sets,
          reps: data.reps,
          weight: data.weight
        }
      }
      const response: any = await authFetch(`${API_HOST}/api/workouts/${selectedWorkout?._id}/exercise`, {
        method: "PUT",
        headers: {
          'Authorization': `Bearer ${session}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestData)
      });
      if (!response.ok) {
        throw new Error(response.message);
      }
      setSuccess("Successfully added exercise to workout");
      setLoading(false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      reset();
      setLoading(false);
    }
  }

  return (
    <Container>
      <ScrollView contentContainerStyle={style.modalContainer}>
        {
          loading ? (
            <Loading size="large" />
          ) : (
            <>
              <AntDesign onPress={onCancel} name="leftcircle" size={24} color={backColor} />
              <PageHeading text={selectedExercise?.title} />
              <View>
                <Text style={[style.exerciseInfo, style.infoRow, textColor]}>{selectedExercise?.type} | {selectedExercise?.bodyPart}</Text>
                <Text style={[style.exerciseInfo, style.infoRow, textColor]}>Equipment: {selectedExercise?.equipment}</Text>
              </View>

              <View style={style.updateFields}>
                <View style={style.input}>
                  <Text style={[style.exerciseInfo, textColor, { fontWeight: "bold" }]}>Sets:</Text>
                  <FormInput
                    control={control}
                    name="sets"
                    placeholder="Number of sets"
                    secureTextEntry={false}
                    rules={{}}
                    isNumberInput={true}
                  />
                </View>

                <View style={style.input}>
                  <Text style={[style.exerciseInfo, textColor, { fontWeight: "bold" }]}>Reps:</Text>
                  <FormInput
                    control={control}
                    name="reps"
                    placeholder="Number of reps"
                    secureTextEntry={false}
                    rules={{}}
                    isNumberInput={true}
                  />
                </View>

                <View style={style.input}>
                  <Text style={[style.exerciseInfo, textColor, { fontWeight: "bold" }]}>Weight:</Text>
                  <FormInput
                    control={control}
                    name="weight"
                    placeholder="Add weight (lbs)"
                    secureTextEntry={false}
                    rules={{}}
                    isNumberInput={true}
                  />
                </View>
              </View>
              <Text style={[style.exerciseInfo, style.infoRow, textColor]}>Please select a workout to add this exercise to:</Text>
              { success && <SuccessMessage message={success} /> }
              { error && <ErrorMessage message={error} /> }
              <View style={style.workouts}>
                {workouts.map((workout) => {
                  return (
                    <Button text={workout.name} key={workout._id} width="20" onPress={() => {
                        setSelectedWorkout(workout)
                      }}
                    />
                  )
                })}
              </View>
              <Text style={[style.exerciseInfo, style.infoRow, textColor]}>Selected workout: {selectedWorkout?.name}</Text>
              <Button text="Add exercise to selected workout" onPress={handleSubmit(addExerciseToWorkout)}/>
            </>
          )
        }
      </ScrollView>
    </Container>
  );
}

const style = StyleSheet.create({
  modalContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
    padding: 20
  },
  exerciseInfo: {
    fontSize: 18
  },
  infoRow: {
    textAlign: 'center',
    fontWeight: 'bold'
  },
  updateFields: {
    width: "100%",
    display: "flex",
    flexDirection: "row",
    gap: 20
  },
  input: {
    flex: 1
  },
  workouts: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20
  },
  lightThemeText: {
    color: Colors.black
  },
  darkThemeText: {
    color: Colors.white
  }
});
