import { Exercise } from "@/app/(tabs)/exercises"
import { Workout } from "@/app/(tabs)/exercises";
import { View, Text, StyleSheet } from "react-native";
import Button from "./Button";
import { useForm } from "react-hook-form";
import FormInput from "./FormInput";
import { useEffect, useState } from "react";
import SuccessMessage from "./SuccessMessage";
import ErrorMessage from "./ErrorMessage";
import Loading from "./Loading";
import { ScrollView } from "react-native";
import AntDesign from '@expo/vector-icons/AntDesign';

type Props = {
  selectedExercise?: Exercise;
  onCancel: () => void;
}

// this is a mock for now, waiting for Balkaran to test his fetches first
const usersCurrentWorkouts: Workout[] = [
  {
    _id: "mock1",
    name: "push day",
    exercises: [
      {
        exercise: {
          _id: "mockEx1",
          title: "Push-ups",
        },
        sets: 3,
        reps: 12,
        weight: undefined,
      },
      {
        exercise: {
          _id: "mockEx2",
          title: "Squats",
        },
        sets: 4,
        reps: 10,
        weight: undefined,
      },
    ],
    user: "mockUser1",
  },
  {
    _id: "mock2",
    name: "leg day",
    exercises: [
      {
        exercise: {
          _id: "mockEx1",
          title: "Push-ups",
        },
        sets: 3,
        reps: 12,
        weight: undefined,
      },
      {
        exercise: {
          _id: "mockEx2",
          title: "Squats",
        },
        sets: 4,
        reps: 10,
        weight: undefined,
      },
    ],
    user: "mockUser1",
  },
  {
    _id: "mock3",
    name: "pull day",
    exercises: [
      {
        exercise: {
          _id: "mockEx1",
          title: "Push-ups",
        },
        sets: 3,
        reps: 12,
        weight: undefined,
      },
      {
        exercise: {
          _id: "mockEx2",
          title: "Squats",
        },
        sets: 4,
        reps: 10,
        weight: undefined,
      },
    ],
    user: "mockUser1",
  },
  {
    _id: "mock4",
    name: "Cardio split",
    exercises: [
      {
        exercise: {
          _id: "mockEx1",
          title: "Push-ups",
        },
        sets: 3,
        reps: 12,
        weight: undefined,
      },
      {
        exercise: {
          _id: "mockEx2",
          title: "Squats",
        },
        sets: 4,
        reps: 10,
        weight: undefined,
      },
    ],
    user: "mockUser1",
  },
  {
    _id: "mock5",
    name: "Full body quack",
    exercises: [
      {
        exercise: {
          _id: "mockEx1",
          title: "Push-ups",
        },
        sets: 3,
        reps: 12,
        weight: undefined,
      },
      {
        exercise: {
          _id: "mockEx2",
          title: "Squats",
        },
        sets: 4,
        reps: 10,
        weight: undefined,
      },
    ],
    user: "mockUser1",
  },
]

type AddExerciseToWorkoutFormData = {
  sets: number;
  reps: number;
  weight: number;
}

export default function AddToWorkoutModal({selectedExercise, onCancel }: Props) {
  useEffect(() => {
    (async () => {
      /**
       * TODO: fetch all workouts;
       */
    })();
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const { control, handleSubmit, reset } = useForm<AddExerciseToWorkoutFormData>({
    defaultValues: {
      sets: 0,
      reps: 0,
      weight: 0
    },
  });

  const addExerciseToWorkout = (data: AddExerciseToWorkoutFormData) => {
    /***
     * TODO: add exercises to workouts
     */
    setSuccess("");
    setError("");
    try {
      if (data.sets <= 0 || data.reps <= 0 || data.weight <= 0) {
        throw new Error("Please ensure you have weights, sets and reps");
      }
      setLoading(true);
      setTimeout(() => setLoading(false), 1000);
      setSuccess("Successfully added exercise to workout");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      reset();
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
            {
              usersCurrentWorkouts.map((e) => {
                return <Button text={e.name} key={e._id} onPress={handleSubmit(addExerciseToWorkout)}/>
              })
            }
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