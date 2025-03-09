import PageHeading from "@/components/ui/PageHeading";
import { Colors } from "@/constants/Colors";
import { StyleSheet, View, Text, ScrollView } from "react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import DropDown, { DropDownItem } from "../../components/ui/DropDown";
import Button from "../../components/ui/Button";
import { useForm } from "react-hook-form";
import FormInput from "../../components/ui/FormInput";
import * as Filters from "../../constants/Filters";
import Loading from "@/components/ui/Loading";
import { API_HOST } from "@/api.config";
import SingleWorkout from "@/components/ui/SingleWorkout";
import {Workout} from "@/constants/Workout";
import Container from "@/components/ui/Container";
import { useSession } from "@/components/auth/ctx";
import { router, useFocusEffect } from "expo-router";
import PlusButton from "@/components/ui/PlusButton";
import ReverseButton from "@/components/ui/ReverseButton";

type WorkoutSearchData = {
  workoutName: string;
};

const bodyPartsOptions: DropDownItem[] = Filters.bodyPartList.map((bp) => ({ label: bp, value: bp }));
const typesOptions: DropDownItem[] = Filters.typeList.map((t) => ({ label: t, value: t }));

export default function HomeScreen() {
  const { session } = useSession();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [bodyPart, setBodyPart] = useState<string>("");
  const [type, setType] = useState<string>("");

  let page = useRef(1);

  const { 
    control, 
    handleSubmit, 
  } = useForm<WorkoutSearchData>({
    defaultValues: {
      workoutName: "",
    },
  });

  useFocusEffect(
    useCallback(()=>{
      (async()=> {
        setLoading(true);
      try {
        const endpoint = session ? `${API_HOST}/api/workouts/random` : `${API_HOST}/api/workouts/public/random`;
        const response = await fetch(endpoint, {
          headers: {
            Authorization: `Bearer ${session}`,
          },
        });
    
        if (!response.ok) {
          throw new Error("You have no personal workouts.");
        }
    
        const data = await response.json();
        setWorkouts([data]);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
      })();
    }, [session])
  );

  const onSearch = async (data: WorkoutSearchData) => {
    setLoading(true);
    try {
      const response = await fetch(
        `${API_HOST}/api/workouts/search?name=${data.workoutName}&bodyPart=${bodyPart}&type=${type}&page=${page.current}&limit=20`,
        {
          headers: {
            Authorization: `Bearer ${session}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Error searching workouts.");
      }

      const _data = await response.json();
      setWorkouts(_data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading size="large" color="#000000" />;
  }

  return (
    <Container> 
      <View style={style.container}>
        <PageHeading text="Workouts" />
        <FormInput
          control={control}
          name="workoutName"
          placeholder="Enter workout name"
          secureTextEntry={false}
          rules={{}}
        />
        
        <View style={style.filters}>
          <DropDown 
            dropDownLabel="Body Part"
            value={bodyPart} 
            setValue={setBodyPart} 
            options={bodyPartsOptions}
          />
          <DropDown 
            dropDownLabel="Type"
            value={type} 
            setValue={setType} 
            options={typesOptions} 
          />
        </View>

        <Button text="Search" onPress={handleSubmit(onSearch)} />

        {error && 
          <View style={style.workoutsContainer}>
            <Text style={style.errorText}>{error}</Text>
            <ReverseButton text="Create a workout" onPress={() => router.push("/profile/createWorkout")} />
          </View>
        }

        <View style={style.workoutsContainer}>
          {workouts.map((workout) => (
            <SingleWorkout key={workout._id} workout={workout} />
          ))}
        </View>

      </View>
    </Container>
  );
}

const style = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10
  },
  filters: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-evenly',
    alignItems: 'center'
  },
  workoutsContainer: {
    marginVertical: 25,
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20
  },
  workoutItem: {
    width: '90%',
    padding: 15,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    backgroundColor: '#f9f9f9',
  },
  workoutName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  exerciseItem: {
    marginBottom: 10,
  },
  exerciseTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  exerciseDetails: {
    fontSize: 14,
    color: '#555',
  },
  errorText: {
    color: 'red',
    marginBottom: 10,
  },
});
