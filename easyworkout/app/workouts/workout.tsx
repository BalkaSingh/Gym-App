import { View, Text, StyleSheet, Linking, Modal, useColorScheme } from "react-native";
import { Link, router, useLocalSearchParams } from "expo-router";
import { Exercise, Workout } from "@/types/Types";
import { useEffect, useState } from "react";
import { API_HOST } from "@/api.config";
import { useSession } from "@/components/auth/ctx";
import Loading from "@/components/ui/Loading";
import AddToWorkoutModal from "@/components/ui/AddToWorkoutModal";
import Container from "@/components/ui/Container";
import PageHeading from "@/components/ui/PageHeading";
import ReverseButton from "@/components/ui/ReverseButton";
import SingleExercise from "@/components/ui/SingleExercise";
import { Colors } from "@/constants/Colors";
import { useAuthFetch } from "@/hooks/useAuthFetch";

// open youtube app if installed, otherwise open the web version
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

// corresponds to the route /workouts/workout?id
export default function WorkoutScreen() {
  // get the workout ID from the URL
  const { id } = useLocalSearchParams();
  const { session } = useSession();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  // used to show the the add to workout plus sign only when the user is logged in 
  const [modalIsVisible, setModalIsVisible] = useState<boolean>(false);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | undefined>(undefined);

  const colorScheme = useColorScheme();
  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;
  const nameColor = colorScheme === "light" ? style.lightThemeName : style.darkThemeName;

  const authFetch = useAuthFetch();

  useEffect(() => {
    const fetchWorkouts = async () => {
      try {
        // Fetch all workouts for the user
        // The api endpoint handle what should be shown based on the user and if the user is logged in or not
        const response = await authFetch(`${API_HOST}/api/workouts/workout/${id}`, {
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
      <Link style={[style.user, textColor]} href={`/profiles?userId=${workout.user._id}`}>Made by <Text style={[nameColor]}>{workout.user.username}</Text></Link>
      <Text style={[style.desc, textColor]}>{workout.description}</Text>

      {workout.exercises.map(({ exercise, sets, reps, weight }, index) => (
        <View key={exercise._id} style={style.exerciseContainer}>
          <SingleExercise
            // add the index to the title using spread operator
            exercise={{ ...exercise, title: `${index + 1} - ${exercise.title}` }}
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
    textAlign: "center",
    padding: 10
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
  lightThemeName: {
    color: Colors.light.tint,
    fontWeight: "bold"
  },
  darkThemeName: {
    color: Colors.dark.light,
    fontWeight: "bold"
  },
  errorText: {
    fontSize: 18,
    color: "red",
    textAlign: "center",
    marginTop: 50,
  },
});
