import FormInput from "@/components/ui/FormInput";
import Loading from "@/components/ui/Loading";
import Button from "@/components/ui/Button";
import PageHeading from "@/components/ui/PageHeading";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { View, StyleSheet, Text } from "react-native";
import { useRouter } from 'expo-router';
import { useSession } from "@/components/auth/ctx";

type RegisterFormData = {
  username: string;
  password: string;
}

export default function RegisterScreen() {
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<string>("");
  const { register, signIn } = useSession();
  const router = useRouter();

  const { 
    control, 
    handleSubmit, 
    formState: { errors } 
  } = useForm<RegisterFormData>({
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const onSubmit = async (data: RegisterFormData): Promise<void> => {
    setError("");
    setLoading(true);
    try {
      await register(data);
      setSuccess("Successfully registered user");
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
    <View style={style.container}>
      <PageHeading text="Register"/>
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
      <Button text="Register" onPress={handleSubmit(onSubmit)} />
      { errors.username && <Text style={style.error}>Username is required</Text> }
      { errors.password && <Text style={style.error}>Password is required</Text> }
      { error && <Text style={style.error}>{error}</Text>} 
      { success && <Text style={style.success}>{success}</Text>}
      <Text
        style={style.text}
        onPress={() => {
          router.replace('/login')
        }}>
        Already have an account? <Text style={{color: "blue"}}>Login</Text>
      </Text>
  </View>
  );
}

const style = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 50
  },
  error: {
    color: "red",
    fontSize: 15
  },
  success: {
    color: "green",
    fontSize: 15
  },
  text: {
    color: "gray",
    fontSize: 15
  }
});
