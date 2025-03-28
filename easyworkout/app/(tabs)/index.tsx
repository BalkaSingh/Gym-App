import PageHeading from "@/components/ui/PageHeading";
import { StyleSheet, View, Text } from "react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import DropDown, { DropDownItem } from "../../components/ui/DropDown";
import Button from "../../components/ui/Button";
import { useForm } from "react-hook-form";
import FormInput from "../../components/ui/FormInput";
import * as Filters from "../../constants/Filters";
import Loading from "@/components/ui/Loading";
import { API_HOST } from "@/api.config";
import SingleWorkout from "@/components/ui/SingleWorkout";
import { Workout } from "@/types/Types";
import Container from "@/components/ui/Container";
import { useSession } from "@/components/auth/ctx";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { useAuthFetch } from "@/hooks/useAuthFetch";

type WorkoutSearchData = {
  workoutName: string;
};

// set up the options for the dropdown menus
const bodyPartsOptions: DropDownItem[] = Filters.bodyPartList.map((bp) => ({ label: bp, value: bp }));
const typesOptions: DropDownItem[] = Filters.typeList.map((t) => ({ label: t, value: t }));

// corresponds to the / route
export default function HomeScreen() {
  const { session } = useSession();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [bodyPart, setBodyPart] = useState<string | number>("");
  const [type, setType] = useState<string | number>("");

  // used to keep track of the current page when loading more workouts
  let page = useRef(1);
  const authFetch = useAuthFetch();

  const { 
    control, 
    handleSubmit, 
  } = useForm<WorkoutSearchData>({
    defaultValues: {
      workoutName: "",
    },
  });

  useEffect(() => {
    (async()=> {
      setLoading(true);
        try {
          const response = await authFetch(`${API_HOST}/api/workouts/favourites`, {
            headers: {
              Authorization: `Bearer ${session}`,
            },
          });
      
          if (!response.ok) {
            throw new Error("You have no personal workouts.");
          }
      
          const data = await response.json();
          setWorkouts(data);
        } catch (err) {
          setError((err as Error).message);
        } finally {
          setLoading(false);
        }
      })();
  }, [authFetch, session]);

  const onSearch = async (data: WorkoutSearchData) => {
    page.current = 1;
    setLoading(true);
    try {
      const url = new URLSearchParams;
      
      url.set("page", String(page.current));
      url.set("limit", "20");
      
      if (data.workoutName) url.set("name", data.workoutName);
      if (bodyPart !== "None") url.set("bodyPart", bodyPart);
      if (type !== "None") url.set("type", type);

      const response = await authFetch(
        `${API_HOST}/api/workouts/search?${url.toString()}`,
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

  const onLoadMore = async (data: WorkoutSearchData) => {
    setLoading(true);
    page.current = page.current + 1;
    
    const url = new URLSearchParams;
    
    url.set("page", String(page.current));
    url.set("limit", "20");  

    if (data.workoutName) url.set("name", data.workoutName);
    if (bodyPart !== "None") url.set("bodyPart", bodyPart as string);
    if (type !== "None") url.set("type", type);

    try {
      const response = await authFetch(
        `${API_HOST}/api/workouts/search?${url.toString()}`, 
        {
          headers: { Authorization: `Bearer ${session}` },
        }
      );

      if (!response.ok) {
        throw new Error("Error searching workouts");
      }

      const _data = await response.json();
      setWorkouts(prev => [...prev, ..._data]);
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container> 
      <View style={style.container}>
        <PageHeading text="Home" />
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

        { loading && <Loading size="large" color="#000000" /> }
        { error && <ErrorMessage message={error}/> }

        <View style={style.workoutsContainer}>
          {
            workouts.length === 0 ?
            <Text style={style.noResults}>No results</Text> 
            :
            workouts.map((workout, key) => (
              <SingleWorkout key={key} workout={workout} />
            ))
          }
        </View>
        { workouts.length > 0 && <Button text="Load More" onPress={handleSubmit(onLoadMore)} /> }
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
  noResults: {
    fontSize: 16
  }
});
