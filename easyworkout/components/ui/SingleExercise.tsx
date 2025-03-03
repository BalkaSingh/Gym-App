import { Pressable, StyleSheet, Text, View } from "react-native";
import Button from "./Button";
import AntDesign from '@expo/vector-icons/AntDesign';

type SingleExerciseProps = {
  id: string
  title: string;
  description: string;
  type: string;
  bodyPart:string;
  equipment: string;
  level: string;
  onClick: (query: string) => void;
  onPlusSignClick: (exId: string) => void;
}

export default function SingleExercise({
  id, 
  title, 
  description, 
  type, 
  bodyPart, 
  equipment, 
  level, 
  onClick, 
  onPlusSignClick
}: SingleExerciseProps) {
  return (
    <View style={style.exerciseCard}>
      <AntDesign style={style.plusIcon} onPress={() => onPlusSignClick(id)} name="pluscircle" size={24} color="white" />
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

const style = StyleSheet.create({
  exerciseCard: {
    backgroundColor: '#007bff',
    padding: 20,
    borderRadius: 12,
    width: '100%',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  plusIcon: {
    alignSelf: 'flex-end'
  },
  exerciseTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 6
  },
  exerciseDescription: {
    fontSize: 14,
    color: 'white',
    marginTop: 6,
  },
  exerciseInfo: {
    fontSize: 14,
    color: 'white',
    marginBottom: 6,
  },
});