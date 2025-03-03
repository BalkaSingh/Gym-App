import { View, Text, ScrollView, StyleSheet, Linking, useColorScheme } from "react-native";
import Button from "./Button";
import SingleExercise from "./SingleExercise";
import Container from "./Container";
import PageHeading from "./PageHeading";
import { Colors } from "@/constants/Colors";

type SingleWorkoutProps = {
  name: string;
  description: string;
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

export default function SingleWorkoutPage({ name, exercises, description }: SingleWorkoutProps) {
  const colorScheme = useColorScheme();

  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;

  return (
    <Container>
      <PageHeading text={name}/>
      <Text style={[style.desc, textColor]}>{description}</Text>
      {exercises.map(({ exercise, sets, reps, weight }, index) => (
        <View key={exercise._id} style={style.exerciseContainer}>
          <SingleExercise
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
          />
        </View>
      ))}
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
  }
});
