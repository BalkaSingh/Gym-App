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
import { StyleSheet, View, Text, useColorScheme } from "react-native";
import { useRouter, useFocusEffect } from 'expo-router';
import { Colors } from "@/constants/Colors";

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
    formState: { errors },
    reset
  } = useForm<LoginFormData>({
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const colorScheme = useColorScheme();
  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;

  // Clear the form when page is focused to prevent leaks
  useFocusEffect(
    useCallback(() => {
      reset({ username: "", password: "" });
      setError("");
      setSuccess("");
      setLoading(false);
    }, [])
  );

  const onSubmit = async (data: LoginFormData): Promise<void> => {
    setError("");
    setLoading(true);
    try {
      await signIn(data);
      setSuccess("Login successful");
      // redirect to home page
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
    return <Loading size="large"/>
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
          width="30"
        />
        <FormInput 
          control={control}
          rules={{ required: true }}
          placeholder="Enter password"
          name="password"
          secureTextEntry={true}
          width="30"
        />
        <Button text="Login" onPress={handleSubmit(onSubmit)} width="20" />
        { errors.username && <ErrorMessage message="Username is required"/> }
        { errors.password && <ErrorMessage message="Username is required"/> }
        { error && <ErrorMessage message={error}/> } 
        { success && <SuccessMessage message="Successfully logged in user"/>}
        <Text
          style={style.text}
          onPress={() => {
            router.replace('/register')
          }}>
          Don't have an account yet? <Text style={textColor}>Register</Text>
        </Text>
        <Text style={style.text} onPress={() => { router.push("/passwordReset")} }>Forgot your password? <Text style={textColor}>Reset</Text></Text> 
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
    fontSize: 15,
    fontFamily: 'Outfit'
  },
  lightThemeText: {
    color: Colors.black
  },
  darkThemeText: {
    color: Colors.white
  }
});
