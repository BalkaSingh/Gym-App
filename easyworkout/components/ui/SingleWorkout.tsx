import { View, Text, StyleSheet, useColorScheme } from "react-native";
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
    const colorScheme = useColorScheme();

    const workoutTheme = colorScheme === "light" ? style.lightTheme : style.darkTheme;
    const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;

    return (
        <View style={[style.workoutItem, workoutTheme]}>
          <Text style={[style.workoutName, textColor]}>{workout.name}</Text>
          <Link style={[textColor, { fontFamily: 'Outfit' }]} href="./index">Made by <strong>{workout.user}</strong></Link>
          <Text style={[style.exerciseTitle, textColor]}>{
            workout.exercises.map((e) => e.exercise.title).join(" | ")
          }</Text>
          <Text style={[textColor, { fontFamily: 'Outfit' }]}>{workout.description}</Text>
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
    borderRadius: 8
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
  },
  lightTheme: {
    backgroundColor: Colors.white,
    borderColor: Colors.light.border,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  darkTheme: {
    backgroundColor: Colors.dark.card,
    borderColor: Colors.dark.border,
    shadowColor: Colors.white,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  lightThemeText: {
    color: Colors.black
  },
  darkThemeText: {
    color: Colors.white
  }
});
