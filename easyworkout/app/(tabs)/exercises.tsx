import PageHeading from "../../components/ui/PageHeading";
import Container from "../../components/ui/Container";
import { MutableRefObject, useRef, useState } from "react";
import DropDownPicker from "react-native-dropdown-picker";

type ExerciseFormData = {
  level: string;
  bodyPart: string;
  type: string;
}

export default function Exercises() {
  const [level, setLevel] = useState<string>("");
  const [bodyPart, setBodyPart] = useState<string>("");
  const [type, setType] = useState<string>("");
  
  /**
   * This is not what is in the database.
   * Kristian, you'll have to look up the actual values for the search parameters
   * in order to populate the dropdown with real values when you do the search issue.
   */
  const temporaryLevels: string[] = [
    "beginner",
    "intermediate",
    "expert"
  ];

  const temporaryBodyPart: string[] = [
    "chest",
    "arms",
    "back",
    "abdominals",
    "legs"
  ];

  const temporaryTypes: string[] = [
    "strength",
    "cardio",
    "pilates"
  ];

  return (
    <Container>
      <PageHeading text="Exercises"/>
    </Container>
  );
}