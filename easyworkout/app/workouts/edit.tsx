import { API_HOST } from "@/api.config";
import { useSession } from "@/components/auth/ctx";
import Container from "@/components/ui/Container";
import ErrorMessage from "@/components/ui/ErrorMessage";
import FormInput from "@/components/ui/FormInput";
import DescriptionInput from "@/components/ui/DescriptionInput";
import PageHeading from "@/components/ui/PageHeading";
import { Workout } from "@/types/Types";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Platform, StyleSheet, Switch, Text, useColorScheme, View } from "react-native";
import { Colors } from "@/constants/Colors";
import Button from "@/components/ui/Button";
import SuccessMessage from "@/components/ui/SuccessMessage";
import ReverseButton from "@/components/ui/ReverseButton";
import { useAuthFetch } from "@/hooks/useAuthFetch";

type EditWorkoutFormData = {
  name: string;
  description: string;
  isPublic: boolean;
}

type EditExercisesFormData = {
  sets: number;
  reps: number;
  weight: number;
}

// corresponds to /workouts/edit?workoutId
export default function EditWorkout() {
  // get the workoutId from the URL
  const { workout } = useLocalSearchParams();
  const { session } = useSession();
  const [selectedWorkout, setSelectedWorkout] = useState<Workout>();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  const colorScheme = useColorScheme();
  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;
  const authFetch = useAuthFetch();

  const { 
    control, 
    handleSubmit, 
    formState: { errors },
    reset
  } = useForm<EditWorkoutFormData>({
    defaultValues: {
      name: "",
      description: "",
      isPublic: true,
    },
  });

  // Clear the form when page is focused so that it is fresh every time
  useFocusEffect(
    useCallback(() => {
      reset({ name: "", description: "", isPublic: true, });
      setError("");
    }, [])
  );

  // TODO combine this with useFocusEffect above
  useEffect(() => {
    (async () => {
      try {
        const response = await authFetch(`${API_HOST}/api/workouts/workout/${workout}`, {
          headers: {
            "Authorization": `Bearer ${session}`
          }
        });

        if (!response.ok) {
          throw new Error("Error getting workout.");
        }

        const data = await response.json();
        setSelectedWorkout(data);

        // Set the default values of the fields
        reset({
          name: data.name,
          description: data.description,
          isPublic: data.isPublic
        })
      } catch (error) {
        setError((error as Error).message);
      }
    })();
  }, [workout, session, reset])

  const updateWorkout = async (data: EditWorkoutFormData) => {
    setError("");
    setSuccess("");

    const body = {
      name: data.name,
      description: data.description,
      exercises: selectedWorkout?.exercises,
      isPublic: data.isPublic
    }

    // if the user doesn't change the name or description, use the existing ones
    if (body.name === "") body.name = `${selectedWorkout?.name}`;
    if (body.description === "") body.description = `${selectedWorkout?.description}`;

    try {
      const response = await authFetch(`${API_HOST}/api/workouts/${selectedWorkout?._id}`, {
        method: "PUT",
        body: JSON.stringify(body),
        headers: {
          "Content-type": "application/json",
          "Authorization": `Bearer ${session}`
        }
      });

      if (!response.ok) {
        throw new Error("Could not update workout.");
      }

      await response.json();
      setSuccess("Successfully updated workout.");
    } catch (error) {
      setError((error as Error).message)
    }
  }

  const switchWidth = Platform.OS === "web" ? "50%" : "100%";

  return (
    <Container>
      <View style={style.editContainer}>
        <PageHeading text={`Editing ${selectedWorkout?.name}`}/>
          {!!error && <ErrorMessage message={error} />}
          {!!success && <SuccessMessage message={success} />}
          <FormInput
            control={control}
            rules={{ required: false }}
            placeholder={"Name"}
            name="name"
            secureTextEntry={false}
            width="50"
          />
          <DescriptionInput 
            control={control}
            rules={{ required: false }}
            placeholder={"Description"}
            name="description"
            secureTextEntry={false}
            width="50"
          />
          <View style={[style.switchContainer, { width: switchWidth }]}>
            <Text style={[style.switchText, textColor]}>Public</Text>
            <Controller
              control={control}
              name="isPublic"
              render={({ field: { value, onChange } }) => (
                <Switch
                  value={value}
                  onValueChange={(val) => onChange(val)}
                  thumbColor={value ? "black" : "gray"}
                  trackColor={{ false: "gray", true: "gray" }}
                />
              )}
            />
          </View>

          <Button text="Update Workout" onPress={handleSubmit(updateWorkout)} width="50" />

          <Text style={[style.switchText, textColor, { textAlign: "center" }]}>Exercises</Text>

          {
            selectedWorkout?.exercises.map((ex, index) => {
              return <Exercise key={index} id={index} exercise={ex} workout={selectedWorkout} />
            })
          }
      </View>
    </Container>
  )
}

function Exercise({ id, exercise, workout }: any) {
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const { session } = useSession();
  const colorScheme = useColorScheme();
  const exerciseTheme = colorScheme === "light" ? style.lightTheme : style.darkTheme;
  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;
  const authFetch = useAuthFetch();

  const { 
    control,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<EditExercisesFormData>({
    defaultValues: {
      sets: exercise.sets,
      reps: exercise.reps,
      weight: exercise.weight
    },
  });

  const updateExercise = async (data: EditExercisesFormData) => {
    setSuccess("");
    setError("");

    const newExercises = [...workout.exercises];
    newExercises[id].sets = data.sets;
    newExercises[id].reps = data.reps;
    newExercises[id].weight = data.weight;

    if (!data.sets) newExercises[id].sets = 0;
    if (!data.reps) newExercises[id].reps = 0;
    if (!data.weight) newExercises[id].weight = 0;

    const body = {
      name: workout.name,
      description: workout.description,
      exercises: newExercises,
      isPublic: workout.isPublic
    }

    try {
      const response = await authFetch(`${API_HOST}/api/workouts/${workout._id}`, {
        method: "PUT",
        body: JSON.stringify(body),
        headers: {
          "Content-type": "application/json",
          "Authorization": `Bearer ${session}`
        }
      });

      if (!response.ok) {
        throw new Error("Could not update exercise.");
      }

      await response.json();
      setSuccess("Successfully updated exercise.");
    } catch (error) {
      setError((error as Error).message)
    }
  }
  
  return (
    <View style={[style.exerciseContainer, exerciseTheme]}>
      <Text style={[style.exerciseTitle, textColor]}>{exercise.exercise.title}</Text>
      <View style={style.updateFields}>
        <View style={style.input}>
          <Text style={[textColor, { fontFamily: "Outfit" }]}>Sets:</Text>
          <FormInput 
            control={control}
            rules={{ required: false }}
            placeholder={"Sets"}
            name="sets"
            secureTextEntry={false}
            isNumberInput={true}
          />
        </View>
        <View style={style.input}>
          <Text style={[textColor, { fontFamily: "Outfit" }]}>Reps:</Text>
          <FormInput 
            control={control}
            rules={{ required: false }}
            placeholder={"Reps"}
            name="reps"
            secureTextEntry={false}
            isNumberInput={true}
          />
        </View>
        <View style={style.input}>
          <Text style={[textColor, { fontFamily: "Outfit" }]}>Weight:</Text>
          <FormInput 
            control={control}
            rules={{ required: false }}
            placeholder={"Weight"}
            name="weight"
            secureTextEntry={false}
            isNumberInput={true}
          />
        </View>
      </View>
      <ReverseButton text="Update Exercise" onPress={handleSubmit(updateExercise)} />

      { !!success && <SuccessMessage message={success} /> }
      { !!error && <ErrorMessage message={error} /> }
    </View>
  )
}

const style = StyleSheet.create({
  editContainer: {
    display: "flex",
    flexDirection: "column",
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20
  },
  switchContainer: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    width: '100%',
    gap: 10,
  },
  exerciseContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    width: '100%'
  },
  exerciseTitle: {
    flex: 2,
    fontSize: 20,
    fontWeight: 'bold',
    color: 'black',
    fontFamily: 'Satoshi'
  },
  switchText: {
    fontSize: 20,
    fontWeight: '500',
    fontFamily: 'Outfit'
  },
  updateFields: {
    width: "100%",
    display: "flex",
    flexDirection: "row",
    gap: 10
  },
  input: {
    flex: 1
  },
  lightTheme: {
    backgroundColor: Colors.white,
    borderColor: Colors.light.border,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  darkTheme: {
    backgroundColor: Colors.dark.card,
    borderColor: Colors.dark.border,
    shadowColor: Colors.white,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  lightThemeText: {
    color: Colors.black
  },
  darkThemeText: {
    color: Colors.white
  }
});
