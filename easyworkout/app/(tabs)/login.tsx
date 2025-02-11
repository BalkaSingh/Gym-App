import Button from "@/components/ui/Button";
import FormInput from "@/components/ui/FormInput";
import Loading from "@/components/ui/Loading";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { View, StyleSheet, Text } from "react-native";

type LoginFormData = {
  username: string;
  password: string;
}

export default function LoginScreen() {
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  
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
      const response = await fetch("http://10.0.2.2:3000/auth/login", {
        method: "POST",
        body: JSON.stringify(data),
        headers: {
          "Content-type": "application/json"
        }
      });
      if (response.status == 401) {
        throw new Error("Invalid credentials")
      }
      const json = await response.json();
    } catch (error: any) {
      if (error as Error) {
        setError(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Loading size="large" color="#000000"/>
    )
  }

  return (
    <View style={style.container}>
      <FormInput 
        control={control}
        rules={{ required: true }}
        placeholder="Enter usernanme"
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
      <Button text="login" onPress={handleSubmit(onSubmit)} />
      { errors.username && <Text style={style.error}>Username is required</Text> }
      { errors.password && <Text style={style.error}>Password is required</Text> }
      { error && <Text style={style.error}>{error}</Text>} 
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
  }
});