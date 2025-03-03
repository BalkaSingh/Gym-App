import { View, Text, ScrollView, StyleSheet, Linking } from "react-native";
import { useLocalSearchParams } from "expo-router";
import Button from "../../components/ui/Button";
import SingleWorkoutPage from "@/components/ui/SingleWorkoutPage";
import {Workout} from "@/constants/Workout";

export default function WorkoutScreen() {
  const { id } = useLocalSearchParams();

  // Mock workout data
  const mockWorkouts: Workout[] = [
    {
      _id: "mock1",
      name: "Full Body Workout",
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur sollicitudin tincidunt sodales. Cras feugiat in sapien nec molestie.",
      exercises: [
        {
          exercise: {
            _id: "mockEx1",
            title: "Push-ups",
            description: "A classic bodyweight exercise.",
            type: "Strength",
            bodyPart: "Chest",
            equipment: "Bodyweight",
            level: "Beginner",
          },
          sets: 3,
          reps: 12,
        },
        {
          exercise: {
            _id: "mockEx2",
            title: "Squats",
            description: "A lower body exercise.",
            type: "Strength",
            bodyPart: "Legs",
            equipment: "Bodyweight",
            level: "Beginner",
          },
          sets: 4,
          reps: 10,
        },
      ],
      user: "mockUser1",
      isPublic: true,
    },
    {
      _id: "mock2",
      name: "Upper Body Strength",
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur sollicitudin tincidunt sodales. Cras feugiat in sapien nec molestie.",
      exercises: [
        {
          exercise: {
            _id: "mockEx3",
            title: "Bench Press",
            description: "A chest exercise using a barbell.",
            type: "Strength",
            bodyPart: "Chest",
            equipment: "Barbell",
            level: "Intermediate",
          },
          sets: 4,
          reps: 8,
          weight: 135,
        },
      ],
      user: "mockUser2",
      isPublic: true,
    },
  ];

  const workout = mockWorkouts.find((w) => w._id === id);

  if (!workout) {
    return <Text style={style.errorText}>Workout not found.</Text>;
  }

  return <SingleWorkoutPage name={workout.name} exercises={workout.exercises} description={workout.description} />;
}

const style = StyleSheet.create({
  errorText: {
    fontSize: 18,
    color: "red",
    textAlign: "center",
    marginTop: 50,
  },
});
