import { View, Text, StyleSheet } from "react-native";
import { Link, useRouter } from "expo-router";
import Button from "./Button";
import ReverseButton from "./ReverseButton";
import { Colors } from "@/constants/Colors";

type SingleWorkoutProps = {
  workout: {
    _id: string;
    name: string;
    user: string;
    description: string;
    exercises: {
      exercise: {
        _id: string;
        title: string;
      };
      sets: number;
      reps: number;
      weight?: number;
    }[];
  };
};

export default function SingleWorkout({ workout }: SingleWorkoutProps) {
    const router = useRouter();
    return (
        <View style={style.workoutItem}>
          <Text style={style.workoutName}>{workout.name}</Text>
          <Link style={{ fontFamily: 'Outfit' }} href="./index">Made by <strong>{workout.user}</strong></Link>
          <Text style={style.exerciseTitle}>{
            workout.exercises.map((e) => e.exercise.title).join(" | ")
          }</Text>
          <Text style={{ fontFamily: 'Outfit' }}>{workout.description}</Text>
          <ReverseButton
              text="View Details"
              onPress={() => router.push(`../workouts/workout?id=${workout._id}`)}
          />
        </View>
    );
}

const style = StyleSheet.create({
  workoutName: {
    fontSize: 22,
    fontWeight: "bold",
    fontFamily: 'Satoshi'
  },
  workoutItem: {
    width:"100%",
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    padding: 10,
    borderWidth: 2,
    borderColor: "#ddd",
    borderRadius: 8,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  exerciseTitle: {
    fontSize: 18,
    fontWeight: "bold",
    fontFamily: 'Satoshi'
  },
  exerciseDetails: {
    fontSize: 14,
    color: "#666",
    marginVertical: 5,
  }
});
