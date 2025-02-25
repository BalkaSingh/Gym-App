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

  // Mock workout data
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
    return <Text style={styles.errorText}>Workout not found.</Text>;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{workout.name}</Text>
      <Text style={styles.user}>{workout.user}</Text>

      {workout.exercises.map(({ exercise, sets, reps, weight }) => (
        <View key={exercise._id} style={styles.exerciseItem}>
          <Text style={styles.exerciseTitle}>{exercise.title}</Text>
          <Text style={styles.exerciseDescription}>{exercise.description}</Text>
          <View style={styles.detailsContainer}>
            <Text style={styles.detailsText}>Type: {exercise.type}</Text>
            <Text style={styles.detailsText}>Body Part: {exercise.bodyPart}</Text>
            <Text style={styles.detailsText}>Equipment: {exercise.equipment}</Text>
            <Text style={styles.detailsText}>Level: {exercise.level}</Text>
            <Text style={styles.detailsText}>Sets: {sets}, Reps: {reps}</Text>
            {weight && <Text style={styles.detailsText}>Weight: {weight} lbs</Text>}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

// Styles
const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#f4f4f4",
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 15,
    color: "#333", 
  },
  user: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 15,
    color: "#444", 
  },
  exerciseItem: {
    backgroundColor: "#fff", 
    padding: 15,
    marginBottom: 20,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  exerciseTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 5,
  },
  exerciseDescription: {
    fontSize: 16,
    color: "#666",
    marginBottom: 10,
  },
  detailsContainer: {
    paddingLeft: 10,
  },
  detailsText: {
    fontSize: 14,
    color: "#444",
    marginBottom: 5,
  },
  errorText: {
    fontSize: 18,
    color: "red",
    textAlign: "center",
    marginTop: 50,
  },
});
