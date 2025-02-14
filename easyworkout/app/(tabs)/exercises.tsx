/* eslint-disable @typescript-eslint/no-unused-vars */
import PageHeading from "../../components/ui/PageHeading";
import Container from "../../components/ui/Container";
import { useState } from "react";
import DropDown, { DropDownItem } from "../../components/ui/DropDown";
import { Linking, StyleSheet, View } from "react-native";
import Button from "../../components/ui/Button";
import SingleExercise from "../../components/ui/SingleExercise";

type Exercise = {
  title: string;
  description: string;
  type: string;
  bodyPart:string;
  equipment: string;
  level: string;
}

export default function Exercises() {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [level, setLevel] = useState<string>("");
  const [bodyPart, setBodyPart] = useState<string>("");
  const [type, setType] = useState<string>("");
  
  /**
   * This is not what is in the database.
   * Kristian, you'll have to look up the actual values for the search parameters
   * in order to populate the dropdown with real values when you do the search issue.
   */
  const temporaryLevels: DropDownItem[] = [
    { label: "beginner", value: "beginner" },
    { label: "intermediate", value: "intermediate" },
    { label: "expert", value: "expert" }
  ];

  const temporaryBodyParts: DropDownItem[] = [
    { label: "chest", value: "chest" },
    { label: "arms", value: "arms" },
    { label: "back", value: "back" },
    { label: "abdominals", value: "abdominals" },
    { label: "legs", value: "legs" }
  ];

  const temporaryTypes: DropDownItem[] = [
    { label: "strength", value: "strength" },
    { label: "cardio", value: "cardio" },
    { label: "pilates", value: "pilates" }
  ];

  const temporaryExercises: Exercise[] = [
    { 
      title: "Placeholder title", 
      description: "Placeholder description", 
      type: "Placeholder type",
      bodyPart: "Placeholder bodyPart",
      equipment: "Placeholder equipment",
      level: "Placeholder level"
    },
    { 
      title: "Placeholder title", 
      description: "Placeholder description", 
      type: "Placeholder type",
      bodyPart: "Placeholder bodyPart",
      equipment: "Placeholder equipment",
      level: "Placeholder level"
    },
    { 
      title: "Placeholder title", 
      description: "Placeholder description", 
      type: "Placeholder type",
      bodyPart: "Placeholder bodyPart",
      equipment: "Placeholder equipment",
      level: "Placeholder level"
    }
  ]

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

  return (
    <Container>
      <View style={style.exerciseContainer}>
        <PageHeading text="Exercises"/>
        <DropDown 
          dropDownLabel="Pick a level"
          value={level} 
          setValue={setLevel} 
          options={temporaryLevels} 
        />
        <DropDown 
          dropDownLabel="Pick a body part"
          value={bodyPart} 
          setValue={setBodyPart} 
          options={temporaryBodyParts} 
        />
        <DropDown 
          dropDownLabel="Pick a type"
          value={type} 
          setValue={setType} 
          options={temporaryTypes} 
        />
        {/* change onPress to do a search */}
        <Button text="Find exercises" onPress={() => {}} />
        {/* the data passed unto the flatlist should be a state variable */}
        <View style={style.individualExercisesContainer}>
          {
            temporaryExercises.map((exercise, key) => {
              return <SingleExercise
                title={exercise.title}
                description={exercise.description}
                type={exercise.type}
                bodyPart={exercise.bodyPart}
                equipment={exercise.equipment}
                level={exercise.level}
                onClick={openYoutube}
              />
            })
          }
        </View>
        <Button text="Load more" onPress={() => {}}/>
      </View>
    </Container>
  );
}

const style = StyleSheet.create({
  exerciseContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    gap: 5,
    marginVertical: 50
  },
  individualExercisesContainer: {
    marginVertical: 25,
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  }
});