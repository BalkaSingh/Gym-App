/* eslint-disable @typescript-eslint/no-unused-vars */
import PageHeading from "../../../components/ui/PageHeading";
import Container from "../../../components/ui/Container";
import { useEffect, useRef, useState } from "react";
import DropDown, { DropDownItem } from "../../../components/ui/DropDown";
import { Modal, Platform, StyleSheet, View } from "react-native";
import Button from "../../../components/ui/Button";
import SingleExercise from "../../../components/ui/SingleExercise";
import { useForm } from "react-hook-form";
import FormInput from "../../../components/ui/FormInput";
import * as Filters from "../../../constants/Filters";
import Loading from "@/components/ui/Loading";
import { API_HOST } from "@/api.config";
import AddToWorkoutModal from "@/components/ui/AddToWorkoutModal";
import { Exercise } from "@/types/Types";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { useAuthFetch } from "@/hooks/useAuthFetch";

type ExerciseTitleSearchData = {
  exerciseTitle: string;
}

// set up the options for the dropdown menus
const bodyPartsOptions: DropDownItem[] = Filters.bodyPartList.map((bp) => { return { label: bp, value: bp } });
const equipmentsOptions: DropDownItem[] = Filters.equipmentList.map((e) => { return { label: e, value: e } });
const levelsOptions: DropDownItem[] = Filters.levelList.map((l) => { return { label: l, value: l } });
const typesOptions: DropDownItem[] = Filters.typeList.map((t) => { return { label: t, value: t } });

// screen that displays all available exercises
export default function Exercises() {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [level, setLevel] = useState<string>("");
  const [bodyPart, setBodyPart] = useState<string>("");
  const [type, setType] = useState<string>("");
  const [equipment, setEquipment] = useState<string>("");
  // used to show the button to add the exercise to the workout if the user is logged in
  const [showAddToWorkoutModal, setShowAddToWorkoutModal] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | undefined>(undefined);

  // used to keep track of the current page when loading more exercises
  let page = useRef(1);

  const authFetch = useAuthFetch();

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

  // when the user clicks the search button, this function will be called
  const onSearch = async (data: ExerciseTitleSearchData) => {
    setError("");

    // reset the page to 1 when the user searches for a new exercise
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
    setError("");

    // when you load more exercises, increment the page by 1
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

  const Layout = Platform.OS === "web" ? WebLayout : MobileLayout;
  
  return (
    <Layout showAddToWorkoutModal={showAddToWorkoutModal} selectedExercise={selectedExercise} setSelectedExercise={setSelectedExercise}
      setShowAddToWorkoutModal={setShowAddToWorkoutModal} control={control} level={level} setLevel={setLevel} levelsOptions={levelsOptions}
      bodyPart={bodyPart} setBodyPart={setBodyPart} bodyPartsOptions={bodyPartsOptions} type={type} setType={setType} typesOptions={typesOptions}
      equipment={equipment} setEquipment={setEquipment} equipmentsOptions={equipmentsOptions} handleSubmit={handleSubmit}
      onSearch={onSearch} error={error} exercises={exercises} loading={loading} loadMore={loadMore} />
  );
}

function MobileLayout({
  showAddToWorkoutModal, selectedExercise, setSelectedExercise, setShowAddToWorkoutModal, control,
  level, setLevel, levelsOptions, bodyPart, setBodyPart, bodyPartsOptions, type, setType, typesOptions,
  equipment, setEquipment, equipmentsOptions, handleSubmit, onSearch, error, exercises, loading, loadMore
}: any) {
  return (
    <Container>
      <Modal visible={showAddToWorkoutModal}>
        <AddToWorkoutModal 
          selectedExercise={selectedExercise} 
          onCancel={() => {
            setSelectedExercise(undefined);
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
        
        <View style={style.filters}>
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
        </View>

        <Button text="Search" onPress={handleSubmit(onSearch)}/>

        {
          error ? <ErrorMessage message={error} /> :
          <View style={style.individualExercisesContainer}>
            {
              exercises.map((exercise) => {
                return <SingleExercise
                  exercise={exercise}
                  key={exercise._id}
                  onPlusSignClick={() => {
                    setSelectedExercise(exercise);
                    setShowAddToWorkoutModal(true);
                  }}
                />
              })
            }
          </View>
        }

        {
          loading ? <Loading size="large"/> : <></>
        }

        <Button text="Load more" onPress={handleSubmit(loadMore)}/>
      </View>
    </Container>
  )
}

function WebLayout({
  showAddToWorkoutModal, selectedExercise, setSelectedExercise, setShowAddToWorkoutModal, control,
  level, setLevel, levelsOptions, bodyPart, setBodyPart, bodyPartsOptions, type, setType, typesOptions,
  equipment, setEquipment, equipmentsOptions, handleSubmit, onSearch, error, exercises, loading, loadMore
}: any) {
  return (
    <section style={{ height: '100%' }}>
      <Modal visible={showAddToWorkoutModal}>
        <AddToWorkoutModal 
          selectedExercise={selectedExercise} 
          onCancel={() => {
            setSelectedExercise(undefined);
            setShowAddToWorkoutModal(false);
          }} 
        />
      </Modal>

      <div style={style.webExerciseContainer}>
        <div style={style.sidePanel}>
          <PageHeading text="Exercises"/>
          <FormInput
            control={control}
            name="exerciseTitle"
            placeholder="Enter exercise name"
            secureTextEntry={false}
            rules={{}}
          />
          
          <div style={style.filters}>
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
          </div>

          <Button text="Search" onPress={handleSubmit(onSearch)}/>
        </div>

        <div style={style.exercisesPanel}>
          {
            error ? <ErrorMessage message={error} /> :
            <div style={style.webIndividualContainer}>
              {
                exercises.map((exercise) => {
                  return <SingleExercise
                    exercise={exercise}
                    key={exercise._id}
                    onPlusSignClick={() => {
                      setSelectedExercise(exercise);
                      setShowAddToWorkoutModal(true);
                    }}
                  />
                })
              }
              {
                loading ? <Loading size="large"/> : <></>
              }
              <Button text="Load more" onPress={handleSubmit(loadMore)}/>

              {/* Fixes the load more button not fully showing */}
              <div style={{ margin: 10 }} />
            </div>
          }
        </div>
      </div>
    </section>
  )
}

const style = StyleSheet.create({
  exerciseContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    gap: 10
  },
  webExerciseContainer: {
    height: '100%',
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-start'
  },
  individualExercisesContainer: {
    marginVertical: 25,
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  sidePanel: {
    height: '100%',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    margin: 20
  },
  exercisesPanel: {
    height: '100%',
    flex: 2
  },
  webIndividualContainer: {
    height: '100%',
    overflowY: 'scroll',
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
    padding: 20
  },
  filters: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    gap: 10
  }
});
