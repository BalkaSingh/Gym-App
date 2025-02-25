import ErrorMessage from "@/components/ui/ErrorMessage";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import FormInput from "@/components/ui/FormInput";
import Loading from "@/components/ui/Loading";
import PageHeading from "@/components/ui/PageHeading";
import SuccessMessage from "@/components/ui/SuccessMessage";
import { useSession } from "@/components/auth/ctx";
import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { StyleSheet, View, Text } from "react-native";
import { useRouter, useFocusEffect } from 'expo-router';
import { API_HOST } from "@/api.config";

type CreateWorkoutFormData = {
  name: string;
  description: string;
  isPublic: boolean;
}

export default function CreateWorkoutScreen() {
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<string>("");
  const router = useRouter();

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
      // Create the workout
      const response = await fetch(`${API_HOST}/auth/register`, {
        method: "POST",
        body: JSON.stringify(data),
        headers: {
          "Content-type": "application/json"
        }
      });
      setSuccess("Workout created successfully");
      router.replace('/')
    } catch (error: any) {
      if (error as Error) {
        setError(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading size="large" color="#000000"/>
  }

  return (
    <Container>
      <View style={style.loginContainer}>
        <PageHeading text="Login"/>
        <FormInput 
          control={control}
          rules={{ required: true }}
          placeholder="Enter username"
          name="username"
          secureTextEntry={false}
        />
        <FormInput 
          control={control}
          rules={{ required: true }}
          placeholder="Enter password"
          name="password"
          secureTextEntry={true}
        />
        <Button text="Login" onPress={handleSubmit(onSubmit)} />
        { errors.username && <ErrorMessage message="Username is required"/> }
        { errors.password && <ErrorMessage message="Username is required"/> }
        { error && <ErrorMessage message={error}/> } 
        { success && <SuccessMessage message="Successfully logged in user"/>}
        <Text
          style={style.text}
          onPress={() => {
            router.replace('/register')
          }}>
          Don't have an account yet? <Text style={{color: "blue"}}>Register</Text>
        </Text>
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
  }
});