import PageHeading from "@/components/ui/PageHeading";
import { Platform, StyleSheet, View, Text } from "react-native";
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
import { useFocusEffect } from "expo-router";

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
  const [bodyPart, setBodyPart] = useState<string>("");
  const [type, setType] = useState<string>("");

  // used to keep track of the current page when loading more workouts
  let page = useRef(1);
  let previousEndpoint = useRef<string>(`${API_HOST}/api/workouts/favourites`);

  const { 
    control, 
    handleSubmit, 
  } = useForm<WorkoutSearchData>({
    defaultValues: {
      workoutName: "",
    },
  });

  useFocusEffect(
    useCallback(() => {
      (async()=> {
        setLoading(true);
          try {
            const response = await fetch(previousEndpoint.current, {
              cache: "no-store",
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
    }, [])
  )

  // useEffect(() => {
  //   (async()=> {
  //     setLoading(true);
  //       try {
  //         const response = await fetch(previousEndpoint.current);
      
  //         if (!response.ok) {
  //           throw new Error("You have no personal workouts.");
  //         }
      
  //         const data = await response.json();
  //         setWorkouts(data);
  //       } catch (err) {
  //         setError((err as Error).message);
  //       } finally {
  //         setLoading(false);
  //       }
  //     })();
  // }, [session ]);

  const onSearch = async (data: WorkoutSearchData) => {
    page.current = 1;
    setLoading(true);
    try {
      const url = new URLSearchParams;
      
      url.set("page", String(page.current));
      url.set("limit", "20");
      
      if (data.workoutName) url.set("name", data.workoutName);
      if (bodyPart !== "None") url.set("bodyPart", bodyPart as string);
      if (type !== "None") url.set("type", type as string);

      previousEndpoint.current = `${API_HOST}/api/workouts/search?${url.toString()}`
      const response = await fetch(previousEndpoint.current);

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
      previousEndpoint.current = `${API_HOST}/api/workouts/search?${url.toString()}`;
      const response = await fetch(previousEndpoint.current);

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

  const Layout = Platform.OS === "web" ? WebLayout : MobileLayout;

  return (
    <Layout control={control} bodyPart={bodyPart} setBodyPart={setBodyPart} type={type}
      setType={setType} handleSubmit={handleSubmit} onSearch={onSearch} workouts={workouts}
      loading={loading} error={error} onLoadMore={onLoadMore} />
  )
}

function MobileLayout({
  control, bodyPart, setBodyPart, type, setType, handleSubmit, onSearch, workouts,
  loading, error, onLoadMore
}: any) {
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

        { error && <ErrorMessage message={error}/> }

        <View style={style.workoutsContainer}>
          {
            workouts.length === 0 ?
            <Text style={style.noResults}>No results</Text> 
            :
            workouts.map((workout) => (
              <SingleWorkout key={workout._id} workout={workout} />
            ))
          }
        </View>
        { workouts.length > 0 && <Button text="Load More" onPress={handleSubmit(onLoadMore)} /> }
      </View>
    </Container>
  );
}

function WebLayout({
  control, bodyPart, setBodyPart, type, setType, handleSubmit, onSearch, workouts,
  loading, error, onLoadMore
}: any) {
  return (
    <section style={style.webContainer}> 
      <div style={style.sidePanel}>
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
      </div>
      <div style={style.webWorkoutsContainer}>
        { error && <ErrorMessage message={error}/> }

        {
          workouts.length === 0 ?
          <Text style={style.noResults}>No results</Text> 
          :
          workouts.map((workout, key) => (
            <SingleWorkout key={key} workout={workout} />
          ))
        }

        { workouts.length > 0 && <Button text="Load More" onPress={handleSubmit(onLoadMore)} /> }

        {/* Fixes the bottom getting cut off a bit */}
        <div style={{ margin: 15 }} />
      </div>
    </section>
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
  webContainer: {
    height: '100%',
    display: 'flex',
    flexDirection: 'row',
  },
  filters: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    gap: 10
  },
  workoutsContainer: {
    marginVertical: 25,
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20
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
  webWorkoutsContainer: {
    height: '100%',
    flex: 2,
    overflowY: 'scroll',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    padding: 20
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
