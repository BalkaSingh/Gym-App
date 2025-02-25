import { View, Text, ScrollView, StyleSheet } from "react-native";

function getQueryParam(param: string) {
  if (typeof window !== "undefined") {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
  }
  return null;
}

export default function WorkoutScreen() {
  const workoutId = getQueryParam("id");

  const mockWorkouts = [
    {
      _id: "mock1",
      name: "Full Body Workout",
      exercises: [
        {
          exercise: {
            _id: "ex1",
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
      ],
    },
    {
      _id: "mock2",
      name: "Upper Body Strength",
      exercises: [
        {
          exercise: {
            _id: "ex2",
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
    },
  ];

  const workout = mockWorkouts.find((w) => w._id === workoutId);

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
          {exercise.weight !== undefined && <Text>Weight: {exercise.weight} lbs</Text>}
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
