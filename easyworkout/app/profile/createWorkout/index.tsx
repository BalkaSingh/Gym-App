import ErrorMessage from "@/components/ui/ErrorMessage";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import FormInput from "@/components/ui/FormInput";
import Loading from "@/components/ui/Loading";
import PageHeading from "@/components/ui/PageHeading";
import SuccessMessage from "@/components/ui/SuccessMessage";
import { useSession } from "@/components/auth/ctx";
import { useState, useCallback } from "react";
import { Controller, useForm } from "react-hook-form";
import { StyleSheet, View, Text, Switch, useColorScheme, Platform } from "react-native";
import { useRouter, useFocusEffect } from 'expo-router';
import { API_HOST } from "@/api.config";
import DescriptionInput from "@/components/ui/DescriptionInput";
import { Colors } from "@/constants/Colors";
import { useAuthFetch } from "@/hooks/useAuthFetch";

type CreateWorkoutFormData = {
  name: string;
  description: string;
  isPublic: boolean;
}

// corresponds to /profile/createWorkout
export default function CreateWorkoutScreen() {
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<string>("");
  const router = useRouter();
  const { session } = useSession();
  const authFetch = useAuthFetch();

  const { 
    control, 
    handleSubmit, 
    formState: { errors },
    reset
  } = useForm<CreateWorkoutFormData>({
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
      setSuccess("");
      setLoading(false);
    }, [])
  );

  const onSubmit = async (data: CreateWorkoutFormData): Promise<void> => {
    setError("");
    setLoading(true);
    try {
      // add empty exercises array to the data
      const dataWithExercises = { ...data, exercises: [] };
      // Create the workout
      const response = await authFetch(`${API_HOST}/api/workouts/`, {
        method: "POST",
        body: JSON.stringify(dataWithExercises),
        headers: {
          "Content-type": "application/json",
          "Authorization": `Bearer ${session}`
        }
      });
      const json = await response.json();
      
      if (response.status === 201) {
        setSuccess("Workout created successfully");
        // when the workout is created, redirect to the page for that workout
        router.replace(`/workouts/workout?id=${json._id}`);
      }
      else {
        setError(json.message);
      }
    } catch (error: any) {
      if (error as Error) {
        setError(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const colorScheme = useColorScheme();
  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;

  if (loading) {
    return <Loading size="large"/>
  }

  const switchWidth = Platform.OS === "web" ? "30%" : "100%";

  return (
    <Container>
      <View style={style.loginContainer}>
        <PageHeading text="Create Workout"/>
        <FormInput 
          control={control}
          rules={{ required: true }}
          placeholder="Name"
          name="name"
          secureTextEntry={false}
          width="30"
        />
        <DescriptionInput 
          control={control}
          rules={{ required: false }}
          placeholder="Description"
          name="description"
          secureTextEntry={false}
          width="30"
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
        <Button text="Create" onPress={handleSubmit(onSubmit)} width="30" />
        { errors.name && <ErrorMessage message="Name is required"/> }
        { error && <ErrorMessage message={error}/> } 
        { success && <SuccessMessage message="Successfully created workout"/>}
      </View>
    </Container>
  );
}

const style = StyleSheet.create({
  loginContainer: {
    height: '100%',
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  text: {
    color: "gray",
    fontSize: 15
  },
  switchContainer: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    width: '100%',
    gap: 10,
  },
  switchText: {
    fontSize: 20,
    fontWeight: '500',
    fontFamily: 'Outfit'
  },
  lightThemeText: {
    color: Colors.black
  },
  darkThemeText: {
    color: Colors.white
  }
});
