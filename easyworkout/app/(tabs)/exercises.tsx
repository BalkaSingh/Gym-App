import PageHeading from "../../components/ui/PageHeading";
import Container from "../../components/ui/Container";
import { useState } from "react";
import DropDown, { DropDownItem } from "../../components/ui/DropDown";
import { StyleSheet, View } from "react-native";

export default function Exercises() {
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
    gap: 30
  }
});