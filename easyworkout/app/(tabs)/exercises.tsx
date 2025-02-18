/* eslint-disable @typescript-eslint/no-unused-vars */
import PageHeading from "../../components/ui/PageHeading";
import Container from "../../components/ui/Container";
import { useState } from "react";
import DropDown, { DropDownItem } from "../../components/ui/DropDown";
import { Linking, StyleSheet, View } from "react-native";
import Button from "../../components/ui/Button";
import SingleExercise from "../../components/ui/SingleExercise";
import { useForm } from "react-hook-form";
import FormInput from "../../components/ui/FormInput";

type Exercise = {
  title: string;
  description: string;
  type: string;
  bodyPart:string;
  equipment: string;
  level: string;
}

type ExerciseTitleSearchData = {
  exerciseTitle: string;
}

export default function Exercises() {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [level, setLevel] = useState<string>("");
  const [bodyPart, setBodyPart] = useState<string>("");
  const [type, setType] = useState<string>("");
  const [equipment, setEquipment] = useState<string>("");
  const { 
    control, 
    handleSubmit, 
    formState: { errors } 
  } = useForm<ExerciseTitleSearchData>({
    defaultValues: {
      exerciseTitle: "",
    },
  });
  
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

  const temporaryEquipment: DropDownItem[] = [
    { label: "barbell", value: "barbell" },
    { label: "body", value: "body" }
  ]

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

  const onExerciseTitleSearch = (data: ExerciseTitleSearchData) => {}

  const onFiltersSearch = () => {}

  return (
    <Container>
      <View style={style.exerciseContainer}>
        <PageHeading text="Exercises"/>
        <FormInput
          control={control}
          name="exerciseTitle"
          placeholder="Enter exercise name"
          secureTextEntry={false}
          rules={{}}
        />
        <Button text="Search by name" onPress={handleSubmit(onExerciseTitleSearch)}/>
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
        <DropDown 
          dropDownLabel="Pick equipment"
          value={equipment} 
          setValue={setEquipment} 
          options={temporaryEquipment} 
        />
        <Button text="Find exercises" onPress={onFiltersSearch} />

        {/* Instead of temporary exercises, use a state variable */}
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

        {/* Maybe show the first 5 inside the list of state variable, then show the next 5 when they click this button ? */}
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
    gap: 10,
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