import { View, Text, ScrollView, StyleSheet, Linking } from "react-native";
import Button from "../../components/ui/Button";
import SingleExercise from "./SingleExercise";

type SingleWorkoutProps = {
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
};

const openYoutube = async (query: string) => {
    const encodedQuery = encodeURIComponent(query);
    const appURL = `vnd.youtube://results?search_query=${encodedQuery}`;
    const webURL = `https://www.youtube.com/results?search_query=${encodedQuery}`;

    const supported = await Linking.canOpenURL(appURL);
    if (supported) {
        await Linking.openURL(appURL);
    } else {
        await Linking.openURL(webURL);
    }
}

export default function SingleWorkout({ name, exercises }: SingleWorkoutProps) {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{name}</Text>
      {exercises.map(({ exercise, sets, reps, weight }) => (
        <View key={exercise._id} style={styles.exerciseContainer}>
          <SingleExercise
            title={exercise.title}
            description={exercise.description}
            type={exercise.type}
            bodyPart={exercise.bodyPart}
            equipment={exercise.equipment}
            level={exercise.level}
            onClick={openYoutube}
          />
          <Text style={styles.setsReps}>Sets: {sets}, Reps: {reps}</Text>
          {weight && <Text style={styles.setsReps}>Weight: {weight} lbs</Text>}
        </View>
      ))}
    </ScrollView>
  );
}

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
    textAlign: "center",
  },
  exerciseContainer: {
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
  setsReps: {
    fontSize: 16,
    color: "#555",
    marginTop: 5,
  },
});
