import { StyleSheet, Text, View, useColorScheme } from "react-native";
import Button from "./Button";
import { Colors } from "@/constants/Colors";

type SingleExerciseProps = {
  title: string;
  description: string;
  type: string;
  bodyPart:string;
  equipment: string;
  level: string;
  onClick: (query: string) => void
}

export default function SingleExercise({
  title, description, type, bodyPart, equipment, level, onClick
}: SingleExerciseProps) {
  const colorScheme = useColorScheme();

  const exerciseTheme = colorScheme === "light" ? style.lightTheme : style.darkTheme;

  return (
    <View style={[style.exerciseCard, exerciseTheme]}>
      <Text style={style.exerciseTitle}>{title}</Text>
      <Text style={style.exerciseDescription}>{description}</Text>
      <Text style={style.exerciseInfo}>Type: {type}</Text>
      <Text style={style.exerciseInfo}>Targets: {bodyPart}</Text>
      <Text style={style.exerciseInfo}>Equipment: {equipment}</Text>
      <Text style={style.exerciseInfo}>Level: {level}</Text>
      <Button text="View Tutorial" onPress={() => onClick(title)}/>
    </View>
  );
}

// TODO: fix the dark theme
const style = StyleSheet.create({
  exerciseCard: {
    padding: 20,
    borderRadius: 12,
    width: '100%',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  exerciseTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'black',
    marginBottom: 6
  },
  exerciseDescription: {
    fontSize: 14,
    color: 'black',
    marginTop: 6,
  },
  exerciseInfo: {
    fontSize: 14,
    color: 'black',
    marginBottom: 6,
  },
  lightTheme: {
    backgroundColor: Colors.light.lightblue,
    boxShadow: "0px 0px 10px black"
  },
  darkTheme: {
    backgroundColor: Colors.dark.orange,
    boxShadow: "0px 0px 10px black"
  }
});