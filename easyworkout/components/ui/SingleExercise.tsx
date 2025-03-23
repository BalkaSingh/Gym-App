import { Linking, StyleSheet, Text, View, useColorScheme } from "react-native";
import { Colors } from "@/constants/Colors";
import ReverseButton from "./ReverseButton";
import AntDesign from '@expo/vector-icons/AntDesign';
import { useSession } from "../auth/ctx";
import { Exercise } from "@/types/Types";

type SingleExerciseProps = {
  exercise: Exercise;
  sets?: number;
  reps?: number;
  weight?: number;
  onPlusSignClick: () => void;
}

// function to open the youtube app or website, depending on the user's device
// if the app is installed, it will open the app, otherwise it will open the website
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

// This is a generic custom exercise card component that can be used throughout the app.
export default function SingleExercise({
  exercise, sets, reps, weight, onPlusSignClick
}: SingleExerciseProps) {
  const colorScheme = useColorScheme();
  const { session } = useSession();

  const exerciseTheme = colorScheme === "light" ? style.lightTheme : style.darkTheme;
  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;
  const iconColor = colorScheme === "light" ? "black" : "white";
  let levelColor = "";
  let weightText = "";

  if (exercise.level === "Beginner") levelColor = Colors.green
  else if (exercise.level === "Intermediate") levelColor = Colors.yellow
  else levelColor = Colors.red

  if (weight) weightText = `| ${weight} lbs`;

  return (
    <View style={[style.exerciseCard, exerciseTheme]}>
      <View style={style.topRow}>
        <Text style={[style.exerciseTitle, textColor]}>{exercise.title}</Text>
        <View style={[style.level, { backgroundColor: levelColor }]}>
          <Text style={[style.exerciseInfo, style.levelText]}>{exercise.level}</Text>
        </View>
      </View>

      <View style={style.topRow}>
        <View style={style.info}>
          <Text style={[style.exerciseInfo, style.infoRow, textColor]}>{exercise.type} | {exercise.bodyPart}</Text>
          <Text style={[style.exerciseInfo, style.infoRow, textColor]}>Equipment: {exercise.equipment}</Text>
          {
            sets || reps || weight ? <Text style={[style.exerciseInfo, style.infoRow, textColor]}>{sets} sets | {reps} reps {weightText}</Text> : null
          }
        </View>
        { !!session && <AntDesign style={style.plusIcon} onPress={onPlusSignClick} name="pluscircle" size={24} color={iconColor} /> }
      </View>

      <Text style={[style.exerciseInfo, textColor]}>{exercise.description}</Text>
      
      <ReverseButton text="View Tutorial" onPress={() => openYoutube(exercise.title)}/>
    </View>
  );
}

const style = StyleSheet.create({
  exerciseCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    width: '100%'
  },
  plusIcon: {
    alignSelf: 'flex-end'
  },
  exerciseTitle: {
    flex: 2,
    fontSize: 20,
    fontWeight: 'bold',
    color: 'black',
    fontFamily: 'Satoshi'
  },
  exerciseInfo: {
    fontSize: 14,
    color: 'black',
    fontFamily: 'Outfit'
  },
  info: {
    gap: 1
  },
  infoRow: {
    textAlign: 'center',
    fontWeight: 'bold'
  },
  topRow: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 5
  },
  level: {
    flex: 1,
    padding: 5,
    borderRadius: 5,
    opacity: 0.5
  },
  levelText: {
    textAlign: 'center'
  },
  lightTheme: {
    backgroundColor: Colors.white,
    borderColor: Colors.light.border,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  darkTheme: {
    backgroundColor: Colors.dark.card,
    borderColor: Colors.dark.border,
    shadowColor: Colors.white,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  lightThemeText: {
    color: Colors.black
  },
  darkThemeText: {
    color: Colors.white
  }
});
