import { StyleSheet, Text, View } from "react-native";
import Button from "./Button";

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
  return (
    <View style={style.exerciseContainer}>
      <Text style={[style.title, style.text]}>{title}</Text>
      <Text style={style.text}>{description}</Text>
      <Text style={style.text}>Type: {type}</Text>
      <Text style={style.text}>Targets: {bodyPart}</Text>
      <Text style={style.text}>Equipment: {equipment}</Text>
      <Text style={style.text}>Level: {level}</Text>
      <Button text="View Tutorial" onPress={() => onClick(title)}/>
    </View>
  );
}

const style = StyleSheet.create({
  exerciseContainer: {
    width: '100%',
    height: 'auto',
    padding: 25,
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'center',
    backgroundColor: 'blue',
    borderRadius: 10,
  },
  text: {
    color: 'white'
  },
  title: {
    fontSize: 30
  }
});