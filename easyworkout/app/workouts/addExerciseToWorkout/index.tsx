import { API_HOST } from "@/api.config";
import { useSession } from "@/components/auth/ctx";
import Container from "@/components/ui/Container";
import ErrorMessage from "@/components/ui/ErrorMessage";
import FormInput from "@/components/ui/FormInput";
import Loading from "@/components/ui/Loading";
import PageHeading from "@/components/ui/PageHeading";
import SuccessMessage from "@/components/ui/SuccessMessage";
import Button from "@/components/ui/Button";
import { useAuthFetch } from "@/hooks/useAuthFetch";
import { Exercise, Workout } from "@/types/Types";
import AntDesign from "@expo/vector-icons/AntDesign";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { ScrollView, useColorScheme, View, Text, StyleSheet } from "react-native";
import { Colors } from "@/constants/Colors";
import { useLocalSearchParams } from "expo-router";
import SingleWorkout from "@/components/ui/SingleWorkout";

type AddExerciseToWorkoutFormData = {
  sets: number;
  reps: number;
  weight: number;
}

// This component is the modal that appears when the user clicks on the Plus button to add an exercise to a workout
export default function AddToWorkoutModal() {

  const { exerciseId } = useLocalSearchParams();
  const { session } = useSession();
  const authFetch = useAuthFetch();

  useEffect(() => {
    const workoutsPromise = authFetch(`${API_HOST}/api/workouts/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session}`
      }
    });
    const exercisePromise = fetch(`${API_HOST}/api/exercises/${exerciseId}`, {
      method: "GET",
      headers: {
        'Content-Type': 'application/json'
      }
    });
    setLoading(true);
    Promise.all([workoutsPromise, exercisePromise])
      .then(responses => {
        return Promise.all(responses.map(response => response.json()))
      })
      .then(jsons => {
        setWorkouts(jsons[0]);
        setExercise(jsons[1]);
      })
      .catch(error => {
        setError((error as Error).message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [session]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [exercise, setExercise] = useState<Exercise>();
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
  const addExerciseToWorkout = async (data: AddExerciseToWorkoutFormData, workoutId: string) => {
    setSuccess("");
    setError("");
    try {
      if (data.sets <= 0 || data.reps <= 0 || data.weight <= 0) {
        throw new Error("Please ensure you have weights, sets and reps");
      }
      setLoading(true);
      const requestData = {
        exercise: {
          exercise: exercise?._id,
          sets: data.sets,
          reps: data.reps,
          weight: data.weight
        }
      }
      const response: any = await authFetch(`${API_HOST}/api/workouts/${workoutId}/exercise`, {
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
        {
          loading ? (
            <Loading size="large" />
          ) : (
            <>
              <PageHeading text={exercise?.title || ""} />
              <View style={{ marginVertical: 20 }}>
                <Text style={[style.exerciseInfo, style.infoRow, textColor]}>{exercise?.type} | {exercise?.bodyPart}</Text>
                <Text style={[style.exerciseInfo, style.infoRow, textColor]}>Equipment: {exercise?.equipment}</Text>
              </View>

              <View style={style.updateFields}>
                <View style={style.input}>
                  <Text style={[style.exerciseInfo, textColor, { fontWeight: "bold" }]}>Sets:</Text>
                  <FormInput
                    control={control}
                    name="sets"
                    placeholder="Sets"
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
                    placeholder="Reps"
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
                    placeholder="lbs"
                    secureTextEntry={false}
                    rules={{}}
                    isNumberInput={true}
                  />
                </View>
              </View>

              <View style={{ marginVertical: 20 }}>
                { success && <SuccessMessage message={success} /> }
                { error && <ErrorMessage message={error} /> }
              </View>
              
              <View style={style.workouts}>
                {workouts && workouts.length > 0 && workouts.map((workout) => {
                  return (
                    <SingleWorkout
                      key={workout._id}
                      workout={workout}
                      showOptions={false}
                      showAddExerciseToWorkout={true}
                      onAddExerciseToWorkout={() => {
                        handleSubmit(data => addExerciseToWorkout(data, workout._id))();
                      }}
                    />
                  )
                })}
              </View>
            </>
          )
        }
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
