import Button from "@/components/ui/Button";
import FormInput from "@/components/ui/FormInput";
import Loading from "@/components/ui/Loading";
import PageHeading from "@/components/ui/PageHeading";
import { useSession } from "@/components/auth/ctx";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { View, StyleSheet, Text } from "react-native";
import { useRouter } from 'expo-router';

type LoginFormData = {
  username: string;
  password: string;
}

export default function LoginScreen() {
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<string>("");
  const { signIn } = useSession();
  const router = useRouter();

  const { 
    control, 
    handleSubmit, 
    formState: { errors } 
  } = useForm<LoginFormData>({
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData): Promise<void> => {
    setError("");
    setLoading(true);
    try {
      await signIn(data);
      setSuccess("Login successful");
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
      { errors.username && <Text style={style.error}>Username is required</Text> }
      { errors.password && <Text style={style.error}>Password is required</Text> }
      { error && <Text style={style.error}>{error}</Text>} 
      { success && <Text style={style.success}>{success}</Text>}
      {/* In case they don't have an account, they can move to the register page */}
      <Text
        style={style.text}
        onPress={() => {
          router.replace('/register')
        }}>
        Don't have an account yet? <Text style={{color: "blue"}}>Register</Text>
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