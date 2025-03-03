import { View, Text, StyleSheet } from "react-native";
import { Link, useRouter } from "expo-router";
import Button from "./Button";
import ReverseButton from "./ReverseButton";

type SingleWorkoutProps = {
  workout: {
    _id: string;
    name: string;
    user: string;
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
        <View style={styles.workoutItem}>
        <Text style={styles.workoutName}>{workout.name}</Text>
        <Link href="./index">User: {workout.user}</Link>
        {workout.exercises.map((exercise) => (
            <View key={exercise.exercise._id}>
                <Text style={styles.exerciseTitle}>{exercise.exercise.title}</Text>
                <Text style={styles.exerciseDetails}>
                    {`Sets: ${exercise.sets}, Reps: ${exercise.reps}`}
                    {exercise.weight && `, Weight: ${exercise.weight}`}
                </Text>
            </View>
        ))}
        <ReverseButton
            text="View Details"
            onPress={() => router.push(`../workouts/workout?id=${workout._id}`)}
        />
        <ReverseButton 
          text="View Profile"
          onPress={() => router.push(`./otherProfile/anotherUserProfile?userId=${workout.user}`)}
        />
        </View>
    );
}

const styles = StyleSheet.create({
  workoutName: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 10,
  },
  workoutItem: {
    marginTop: 10,
    width:"100%",
    padding: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    backgroundColor: "#fff",
  },
  exerciseTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  exerciseDetails: {
    fontSize: 14,
    color: "#666",
    marginVertical: 5,
  },
});