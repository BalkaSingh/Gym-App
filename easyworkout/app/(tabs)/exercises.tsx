/* eslint-disable @typescript-eslint/no-unused-vars */
import PageHeading from "../../components/ui/PageHeading";
import Container from "../../components/ui/Container";
import { useState } from "react";
import DropDown, { DropDownItem } from "../../components/ui/DropDown";
import { FlatList, Linking, ScrollView, StyleSheet, View } from "react-native";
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
      <ScrollView contentContainerStyle={style.exerciseContainer}>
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
        <FlatList
          data={temporaryExercises}
          renderItem={(element) => {
            return <SingleExercise
              title={element.item.title}
              description={element.item.description}
              type={element.item.type}
              bodyPart={element.item.bodyPart}
              equipment={element.item.equipment}
              level={element.item.level}
              onClick={openYoutube}
          />
          }}
          contentContainerStyle={style.individualExercisesContainer}
        />
        <Button text="Load more" onPress={() => {}}/>
      </ScrollView>
    </Container>
  );
}

const style = StyleSheet.create({
  exerciseContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    gap: 30
  },
  individualExercisesContainer: {
    marginTop: 25,
    width: '100%',
    marginBottom: 25,
    display: 'flex',
    alignItems: 'center',
    gap: 20,
  }
});