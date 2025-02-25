import { View, Text, ScrollView, StyleSheet } from "react-native";
import { useLocalSearchParams } from "expo-router";

type Workout = {
  _id: string;
  name: string;
  exercises: {
    exercise: {
      _id: string;
      title: string;
      description: string;
      type: string;
      bodyPart: string;
      equipment: string;
      level: string;
    };
    sets: number;
    reps: number;
    weight?: number;
  }[];
  user: string;
  isPublic: boolean;
};

export default function WorkoutScreen() {
  const { id } = useLocalSearchParams();

  const mockWorkouts: Workout[] = [
    {
      _id: "mock1",
      name: "Full Body Workout",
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
          weight: undefined,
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
          weight: undefined,
        },
      ],
      user: "mockUser1",
      isPublic: true,
    },
    {
      _id: "mock2",
      name: "Upper Body Strength",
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
    // {
    //   _id: "mock3",
    //   name: "Lower Body Strength",
    //   exercises: [
    //     {
    //       exercise: {
    //         _id: "mockEx4",
    //         title: "Weighted Squat",
    //         description: "A lower body exercise using a barbell.",
    //         type: "Strength",
    //         bodyPart: "Legs",
    //         equipment: "Barbell",
    //         level: "Intermediate",
    //       },
    //       sets: 3,
    //       reps: 8,
    //       weight: 135,
    //     },
    //   ],
    //   user: "mockUser3",
    //   isPublic: true,
    // },
  ];

  const workout = mockWorkouts.find((w) => w._id === id);

  if (!workout) {
    return <Text style={styles.errorText}>Workout not found.</Text>;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{workout.name}</Text>
      {workout.exercises.map((exercise) => (
        <View key={exercise.exercise._id} style={styles.exerciseItem}>
          <Text style={styles.exerciseTitle}>{exercise.exercise.title}</Text>
          <Text>Description: {exercise.exercise.description}</Text>
          <Text>Type: {exercise.exercise.type}</Text>
          <Text>Body Part: {exercise.exercise.bodyPart}</Text>
          <Text>Equipment: {exercise.exercise.equipment}</Text>
          <Text>Level: {exercise.exercise.level}</Text>
          <Text>Sets: {exercise.sets}, Reps: {exercise.reps}</Text>
          {exercise.weight && <Text>Weight: {exercise.weight} lbs</Text>}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 10 },
  exerciseItem: { marginBottom: 15 },
  exerciseTitle: { fontSize: 18, fontWeight: "600" },
  errorText: { fontSize: 18, color: "red", textAlign: "center" },
});
