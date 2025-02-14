import PageHeading from "../../components/ui/PageHeading";
import Container from "../../components/ui/Container";
import { useState } from "react";
import DropDown, { DropDownItem } from "../../components/ui/DropDown";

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
      <PageHeading text="Exercises"/>
      <DropDown 
        value={level} 
        setValue={setLevel} 
        options={temporaryLevels} 
      />
      <DropDown 
        value={bodyPart} 
        setValue={setBodyPart} 
        options={temporaryBodyParts} 
      />
      <DropDown 
        value={type} 
        setValue={setType} 
        options={temporaryTypes} 
      />
    </Container>
  );
}