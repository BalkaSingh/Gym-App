/* eslint-disable @typescript-eslint/no-unused-vars */
import PageHeading from "../../components/ui/PageHeading";
import Container from "../../components/ui/Container";
import { useEffect, useRef, useState } from "react";
import DropDown, { DropDownItem } from "../../components/ui/DropDown";
import { Alert, Linking, Modal, StyleSheet, Text, View } from "react-native";
import Button from "../../components/ui/Button";
import SingleExercise from "../../components/ui/SingleExercise";
import { useForm } from "react-hook-form";
import FormInput from "../../components/ui/FormInput";
import * as Filters from "../../constants/Filters";
import Loading from "@/components/ui/Loading";
import { API_HOST } from "@/api.config";
import AddToWorkoutModal from "@/components/ui/AddToWorkoutModal";

export type Exercise = {
  _id: string;
  title: string;
  description: string;
  type: string;
  bodyPart:string;
  equipment: string;
  level: string;
}

export type Workout = {
  _id: string;
  name: string;
  user: string;
  exercises: {
    exercise: {
      _id: string;
      title: string;
    };
    sets: number;
    reps: number;
    weight?: number;
  }[];
};

type ExerciseTitleSearchData = {
  exerciseTitle: string;
}

const bodyPartsOptions: DropDownItem[] = Filters.bodyPartList.map((bp) => { return { label: bp, value: bp } });
const equipmentsOptions: DropDownItem[] = Filters.equipmentList.map((e) => { return { label: e, value: e } });
const levelsOptions: DropDownItem[] = Filters.levelList.map((l) => { return { label: l, value: l } });
const typesOptions: DropDownItem[] = Filters.typeList.map((t) => { return { label: t, value: t } });

export default function Exercises() {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [level, setLevel] = useState<string>("");
  const [bodyPart, setBodyPart] = useState<string>("");
  const [type, setType] = useState<string>("");
  const [equipment, setEquipment] = useState<string>("");
  const [showAddToWorkoutModal, setShowAddToWorkoutModal] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | undefined>(undefined);
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | undefined>(undefined);

  let page = useRef(1);

  const { 
    control, 
    handleSubmit, 
    formState: { errors } 
  } = useForm<ExerciseTitleSearchData>({
    defaultValues: {
      exerciseTitle: "",
    },
  });

  useEffect(() => {
    (async () => {
      setLoading(true);

      try {
        const response = await fetch(`${API_HOST}/api/exercises/random`);

        if (!response.ok) {
          throw new Error("Error getting exercises.");
        }

        const data = await response.json();
        setExercises(data);
      } catch(err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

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

  const onSearch = async (data: ExerciseTitleSearchData) => {
    page.current = 1;
    try {
      setLoading(true);
      const response = await fetch(`${API_HOST}/api/exercises?title=${data.exerciseTitle}&type=${type}&bodyPart=${bodyPart}&equipment=${equipment}&level=${level}&page=${page.current}&limit=20`);

      if (!response.ok) {
        throw new Error("Error getting exercises.");
      }

      const _data = await response.json();
      setExercises(_data);
    } catch(err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const loadMore = async (data: ExerciseTitleSearchData) => {
    page.current = page.current + 1;
    try {
      setLoading(true);
      const response = await fetch(`${API_HOST}/api/exercises?title=${data.exerciseTitle}&type=${type}&bodyPart=${bodyPart}&equipment=${equipment}&level=${level}&page=${page.current}&limit=20`);
      
      if (!response.ok) {
        throw new Error("Error getting exercises.");
      }

      const _data = await response.json();
      setExercises(prev => [...prev, ..._data]);
    } catch(err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <Loading size="large" color="#000000" />
  }
  
  return (
    <Container>
      <Modal visible={showAddToWorkoutModal}>
        <AddToWorkoutModal 
          selectedExercise={selectedExercise} 
          selectedWorkout={selectedWorkout} 
          onCancel={() => {
            setSelectedExercise(undefined);
            setSelectedWorkout(undefined);
            setShowAddToWorkoutModal(false);
          }} 
        />
      </Modal>

      <View style={style.exerciseContainer}>
        <PageHeading text="Exercises"/>
        <FormInput
          control={control}
          name="exerciseTitle"
          placeholder="Enter exercise name"
          secureTextEntry={false}
          rules={{}}
        />
        
        <DropDown 
          dropDownLabel="Pick a level"
          value={level} 
          setValue={setLevel} 
          options={levelsOptions} 
        />
        <DropDown 
          dropDownLabel="Pick a body part"
          value={bodyPart} 
          setValue={setBodyPart} 
          options={bodyPartsOptions} 
        />
        <DropDown 
          dropDownLabel="Pick a type"
          value={type} 
          setValue={setType} 
          options={typesOptions} 
        />
        <DropDown 
          dropDownLabel="Pick equipment"
          value={equipment} 
          setValue={setEquipment} 
          options={equipmentsOptions} 
        />

        <Button text="Search" onPress={handleSubmit(onSearch)}/>

        <View style={style.individualExercisesContainer}>
          {
            exercises.map((exercise) => {
              return <SingleExercise
                id={exercise._id}
                key={exercise._id}
                title={exercise.title}
                description={exercise.description}
                type={exercise.type}
                bodyPart={exercise.bodyPart}
                equipment={exercise.equipment}
                level={exercise.level}
                onClick={openYoutube}
                onPlusSignClick={() => {
                  setSelectedExercise(exercise);
                  setShowAddToWorkoutModal(true);
                }}
              />
            })
          }
        </View>

        {/* Maybe show the first 5 inside the list of state variable, then show the next 5 when they click this button ? */}
        <Button text="Load more" onPress={handleSubmit(loadMore)}/>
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
