import { View, Text, ScrollView, StyleSheet, Linking, Modal, Alert } from "react-native";
import Button from "./Button";
import SingleExercise from "./SingleExercise";
import { useState } from "react";
import { Exercise } from "@/app/(tabs)/exercises";
import AddToWorkoutModal from "./AddToWorkoutModal";

type User = {
  _id: string;
  username: string;
  imageUrl?: string;
};

type Exercise = {
  _id: string;
  title: string;
  description: string;
  type: string;
  bodyPart: string;
  equipment: string;
  level: string;
};

type SingleWorkoutProps = {
  name: string;
  description?: string;
  user: User;
  exercises: {
    exercise: string | Exercise; // Can be exercise ID or full exercise object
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
};

export default function SingleWorkoutPage({ name, description, user, exercises }: SingleWorkoutProps) {
  const [modalIsVisible, setModalIsVisible] = useState<boolean>(false);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | undefined>(undefined);
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Modal visible={modalIsVisible}>
        <AddToWorkoutModal 
          selectedExercise={selectedExercise} 
          onCancel={() => {
            setSelectedExercise(undefined);
            setModalIsVisible(false);
          }} 
        />
      </Modal>
      <Text style={styles.title}>{name}</Text>
      {description && <Text>{description}</Text>}

      <Text>Created by: {user.username}</Text>
      {description && <Text>{description}</Text>}
      {exercises.map(({ exercise, sets, reps, weight }, index) => (
        <View key={index} style={styles.exerciseContainer}>
          {/* Handle both string and object cases for exercise */}
          {typeof exercise === "string" ? (
            <Text>Exercise ID: {exercise}</Text> // Display the ID if it's a string
          ) : (
            <SingleExercise
              id={exercise._id}
              title={exercise.title}
              description={exercise.description}
              type={exercise.type}
              bodyPart={exercise.bodyPart}
              equipment={exercise.equipment}
              level={exercise.level}
              onClick={openYoutube}
              onPlusSignClick={() => {
                setSelectedExercise(exercise);
                setModalIsVisible(true);
              }}
            />
          )}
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