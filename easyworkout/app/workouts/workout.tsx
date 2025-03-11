import { View, Text, ScrollView, StyleSheet, Linking, Modal, useColorScheme } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import SingleWorkoutPage from "@/components/ui/SingleWorkoutPage";
import { Exercise, User, Workout } from "@/types/Types";
import { useEffect, useState } from "react";
import { API_HOST } from "@/api.config";
import { useSession } from "@/components/auth/ctx";
import Loading from "@/components/ui/Loading";
import AddToWorkoutModal from "@/components/ui/AddToWorkoutModal";
import Container from "@/components/ui/Container";
import PageHeading from "@/components/ui/PageHeading";
import ReverseButton from "@/components/ui/ReverseButton";
import SingleExercise from "@/components/ui/SingleExercise";
import exercises from "../(tabs)/exercises";
import { Colors } from "@/constants/Colors";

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

export default function WorkoutScreen() {
  const { id } = useLocalSearchParams();
  const { session } = useSession();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [modalIsVisible, setModalIsVisible] = useState<boolean>(false);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | undefined>(undefined);

  const colorScheme = useColorScheme();
  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;

  useEffect(() => {
    const fetchWorkouts = async () => {
      try {
        // Fetch all workouts for the user
        const response = await fetch(`${API_HOST}/api/workouts/workout/${id}`, {
          headers: {
            Authorization: `Bearer ${session}`,
          },
        });

        if (!response.ok) {
          throw new Error("Error fetching workouts.");
        }

        const data = await response.json();

        setWorkout(data);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };

    fetchWorkouts();
  }, [id, session]);

  if (loading) {
    return <Loading size="large" color="#000000" />;
  }

  if (error) {
    return <Text style={style.errorText}>{error}</Text>;
  }

  if (!workout) {
    return <Text style={style.errorText}>Workout not found. ID: {id}</Text>;
  }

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

      <PageHeading text={workout.name}/>
      <Text>Created by: {workout.user.username}</Text>
      <Text style={[style.desc, textColor]}>{workout.description}</Text>

      {workout.exercises.map(({ exercise, sets, reps, weight }, index) => (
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
  },
  errorText: {
    fontSize: 18,
    color: "red",
    textAlign: "center",
    marginTop: 50,
  },
});
