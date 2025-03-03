import PageHeading from "@/components/ui/PageHeading";
import { Colors } from "@/constants/Colors";
import { StyleSheet, View, Text, ScrollView } from "react-native";
import { useEffect, useRef, useState } from "react";
import DropDown, { DropDownItem } from "../../components/ui/DropDown";
import Button from "../../components/ui/Button";
import { useForm } from "react-hook-form";
import FormInput from "../../components/ui/FormInput";
import * as Filters from "../../constants/Filters";
import Loading from "@/components/ui/Loading";
// import { API_HOST } from "@/api.config";
import SingleWorkout from "@/components/ui/SingleWorkout";
import {Workout} from "@/constants/Workout";
import Container from "@/components/ui/Container";

type WorkoutSearchData = {
  workoutName: string;
};

const bodyPartsOptions: DropDownItem[] = Filters.bodyPartList.map((bp) => ({ label: bp, value: bp }));
const typesOptions: DropDownItem[] = Filters.typeList.map((t) => ({ label: t, value: t }));

export default function HomeScreen() {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [bodyPart, setBodyPart] = useState<string>("");
  const [type, setType] = useState<string>("");

  let page = useRef(1);

  const { 
    control, 
    handleSubmit, 
    formState: { errors } 
  } = useForm<WorkoutSearchData>({
    defaultValues: {
      workoutName: "",
    },
  });

  // Hardcoded mock workout data
  // Remove this when doing the real fetch
  const mockWorkouts: Workout[] = [
    {
      _id: "mock1",
      name: "Full Body Workout",
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur sollicitudin tincidunt sodales. Cras feugiat in sapien nec molestie. Proin pretium mollis rhoncus. Phasellus sollicitudin tempor dui vel euismod. Cras quis lobortis libero. Sed ultricies orci quis orci blandit malesuada vel a eros. Morbi suscipit venenatis sapien, non semper quam porta et.",
      exercises: [
        {
          exercise: {
            _id: "mockEx1",
            title: "Push-ups",
            description: "A classic bodyweight exercise.",
            type: "Strength",
            bodyPart: "Chest",
            equipment: "Bodyweight",
            level: "Beginner",
          },
          sets: 3,
          reps: 12,
          weight: undefined,
        },
        {
          exercise: {
            _id: "mockEx2",
            title: "Squats",
            description: "A lower body exercise.",
            type: "Strength",
            bodyPart: "Legs",
            equipment: "Bodyweight",
            level: "Beginner",
          },
          sets: 4,
          reps: 10,
          weight: undefined,
        },
      ],
      user: "mockUser1",
      isPublic: true,
    },
    {
      _id: "mock2",
      name: "Upper Body Strength",
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur sollicitudin tincidunt sodales. Cras feugiat in sapien nec molestie. Proin pretium mollis rhoncus. Phasellus sollicitudin tempor dui vel euismod. Cras quis lobortis libero. Sed ultricies orci quis orci blandit malesuada vel a eros. Morbi suscipit venenatis sapien, non semper quam porta et.",
      exercises: [
        {
          exercise: {
            _id: "mockEx3",
            title: "Bench Press",
            description: "A chest exercise using a barbell.",
            type: "Strength",
            bodyPart: "Chest",
            equipment: "Barbell",
            level: "Intermediate",
          },
          sets: 4,
          reps: 8,
          weight: 135,
        },
      ],
      user: "mockUser2",
      isPublic: true,
    },
    // {
    //   _id: "mock3",
    //   name: "Lower Body Strength",
    //   description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur sollicitudin tincidunt sodales. Cras feugiat in sapien nec molestie. Proin pretium mollis rhoncus. Phasellus sollicitudin tempor dui vel euismod. Cras quis lobortis libero. Sed ultricies orci quis orci blandit malesuada vel a eros. Morbi suscipit venenatis sapien, non semper quam porta et.",
    //   exercises: [
    //     {
    //       exercise: {
    //         _id: "mockEx4",
    //         title: "Weighted Squat",
    //         description: "A lower body exercise using a barbell.",
    //         type: "Strength",
    //         bodyPart: "Legs",
    //         equipment: "Barbell",
    //         level: "Intermediate",
    //       },
    //       sets: 3,
    //       reps: 8,
    //       weight: 135,
    //     },
    //   ],
    //   user: "mockUser3",
    //   isPublic: true,
    // },
  ];

  useEffect(() => {
    // Commented out the fetch logic for now
    // fetchWorkouts();

    // Use mock data instead
    // Remove this when doing the real fetch
    setWorkouts(mockWorkouts);
  }, []);

  /*
  const fetchWorkouts = async (data: WorkoutSearchData = { workoutName: "" }) => {
    try {
      setLoading(true);
      const response = await fetch(
        `${API_HOST}/api/workouts/search?name=${data.workoutName}&bodyPart=${bodyPart}&type=${type}&page=${page.current}&limit=20`
      );

      if (!response.ok) {
        throw new Error("Error getting workouts.");
      }

      const _data = await response.json();
      setWorkouts(_data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };
  */

  const onSearch = async (data: WorkoutSearchData) => {
    // Commented out the fetch logic for now
    // page.current = 1;
    // await fetchWorkouts(data);

    // Filter mock data based on search input
    // Remove this when doing the real fetch
    const filteredWorkouts = mockWorkouts.filter((workout) =>
      workout.name.toLowerCase().includes(data.workoutName.toLowerCase())
    );
    setWorkouts(filteredWorkouts);
  };

  const loadMore = async (data: WorkoutSearchData) => {
    // page.current = page.current + 1;
    // await fetchWorkouts(data);

    // Simulate loading more data by adding the same mock data again
    // Remove this when doing the real fetch
    setWorkouts((prevWorkouts) => [...prevWorkouts, ...mockWorkouts]);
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

        {error && <Text style={style.errorText}>{error}</Text>}

        <View style={style.workoutsContainer}>
          {mockWorkouts.map((workout) => (
            <SingleWorkout key={workout._id} workout={workout} />
          ))}
        </View>

        <Button text="Load more" onPress={handleSubmit(loadMore)} />
      </View>
    </Container>
  );
}

const style = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
  },
  container: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10
  },
  filters : {
    width: '100%',
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-evenly',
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
