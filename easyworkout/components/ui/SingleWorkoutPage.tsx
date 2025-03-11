import { View, Text, StyleSheet, Linking, useColorScheme, Modal } from "react-native";
import SingleExercise from "./SingleExercise";
import Container from "./Container";
import PageHeading from "./PageHeading";
import { Colors } from "@/constants/Colors";
import { useState } from "react";
import { Exercise, User } from "@/types/Types";
import AddToWorkoutModal from "./AddToWorkoutModal";
import ReverseButton from "./ReverseButton";
import { router } from "expo-router";

type SingleWorkoutProps = {
  name: string;
  description?: string;
  user: User;
  exercises: {
    exercise: Exercise; // Can be exercise ID or full exercise object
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
  const colorScheme = useColorScheme();
  const [modalIsVisible, setModalIsVisible] = useState<boolean>(false);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | undefined>(undefined);

  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;

  return (
    <Container>
      <Modal visible={modalIsVisible}>
        <AddToWorkoutModal 
          selectedExercise={selectedExercise} 
          onCancel={() => {
            setSelectedExercise(undefined);
            setModalIsVisible(false);
          }} 
        />
      </Modal>

      <PageHeading text={name}/>
      <Text style={[style.user, textColor]}>Made by {user.username}</Text>
      <Text style={[style.desc, textColor]}>{description}</Text>

      {exercises.map(({ exercise, sets, reps, weight }, index) => (
        <View key={exercise._id} style={style.exerciseContainer}>
          <SingleExercise
            id={exercise._id}
            title={`${++index} - ${exercise.title}`}
            description={exercise.description}
            type={exercise.type}
            bodyPart={exercise.bodyPart}
            equipment={exercise.equipment}
            level={exercise.level}
            sets={sets}
            reps={reps}
            weight={weight}
            onClick={openYoutube}
            onPlusSignClick={() => {
              setSelectedExercise(exercise);
              setModalIsVisible(true);
            }}
          />
        </View>
      ))}
      <ReverseButton text="Find Exercises" onPress={() => {router.push("/exercises")}} />
    </Container>
  );
}

const style = StyleSheet.create({
  title: {
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 15,
    color: "#333",
    textAlign: "center",
  },
  user: {
    fontSize: 16,
    fontFamily: "Outfit",
    textAlign: "center"
  },
  desc: {
    margin: 10,
    fontFamily: 'Outfit'
  },
  exerciseContainer: {
    padding: 10,
  },
  setsReps: {
    fontSize: 16,
    color: "#555",
    marginTop: 5,
  },
  lightThemeText: {
    color: Colors.black
  },
  darkThemeText: {
    color: Colors.white
  }
});
