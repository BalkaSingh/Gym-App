import { Exercise } from "@/app/(tabs)/exercises"
import { Workout } from "@/app/(tabs)/exercises";
import { View, Text, StyleSheet, Alert } from "react-native";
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

type Props = {
  selectedExercise?: Exercise;
  onCancel: () => void;
}

type AddExerciseToWorkoutFormData = {
  sets: number;
  reps: number;
  weight: number;
}

export default function AddToWorkoutModal({selectedExercise, onCancel }: Props) {
  const { session } = useSession();
  useEffect(() => {
    (async () => {
      try {
        const response: any = await fetch(`${API_HOST}/api/workouts/`, {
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
  }, [selectedExercise]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | undefined>(undefined); 

  const { control, handleSubmit, reset } = useForm<AddExerciseToWorkoutFormData>({
    defaultValues: {
      sets: 0,
      reps: 0,
      weight: 0
    },
  });

  const addExerciseToWorkout = async (data: AddExerciseToWorkoutFormData) => {
    setSuccess("");
    setError("");
    try {
      if (selectedWorkout == undefined) {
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
      const response: any = await fetch(`${API_HOST}/api/workouts/${selectedWorkout?._id}/exercise`, {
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
    <ScrollView contentContainerStyle={style.modalContainer}>
      {
        loading ? (
          <Loading color="#000000" size="large" />
        ) : (
          <>
            <AntDesign onPress={onCancel} name="leftcircle" size={24} color="blue" />
            <Text style={style.exerciseInfo}>Title: {selectedExercise?.title}</Text>
            <Text style={style.exerciseInfo}>Type: {selectedExercise?.type}</Text>
            <Text style={style.exerciseInfo}>Level: {selectedExercise?.level}</Text>
            <Text style={style.exerciseInfo}>Equipment: {selectedExercise?.equipment}</Text>
            <FormInput
              control={control}
              name="sets"
              placeholder="Number of sets"
              secureTextEntry={false}
              rules={{}}
              isNumberInput={true}
            />
            <FormInput
              control={control}
              name="reps"
              placeholder="Number of reps"
              secureTextEntry={false}
              rules={{}}
              isNumberInput={true}
            />
            <FormInput
              control={control}
              name="weight"
              placeholder="Add weight (lbs)"
              secureTextEntry={false}
              rules={{}}
              isNumberInput={true}
            />
            <Text>Please select a workout to add this exercise to:</Text>
            { success && <SuccessMessage message={success} /> }
            { error && <ErrorMessage message={error} /> }
            {workouts.map((workout) => {
              return (
                <Button text={workout.name} key={workout._id} onPress={() => {
                    setSelectedWorkout(workout)
                  }}
                />
              )
            })}
            <Text>Selected workout: {selectedWorkout?.name}</Text>
            <Button text="Add exercise to selected workout" onPress={handleSubmit(addExerciseToWorkout)}/>
          </>
        )
      }
    </ScrollView>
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
  }
});