import FormInput from "@/components/ui/FormInput";
import Loading from "@/components/ui/Loading";
import Button from "@/components/ui/Button";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { View, StyleSheet, Text } from "react-native";
import PageHeading from "@/components/ui/PageHeading";

type RegisterFormData = {
  username: string;
  password: string;
}

export default function RegisterScreen() {
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<string>("");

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
      const response = await fetch("http://10.0.2.2:8080/auth/register", {
        method: "POST",
        body: JSON.stringify(data),
        headers: {
          "Content-type": "application/json"
        }
      });
      const json = await response.json();
      if (response.status !== 200) {
        throw new Error(json.message);
      }
      setSuccess("Successfully registered user");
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
      <Button text="register" onPress={handleSubmit(onSubmit)} />
      { errors.username && <Text style={style.error}>Username is required</Text> }
      { errors.password && <Text style={style.error}>Password is required</Text> }
      { error && <Text style={style.error}>{error}</Text>} 
      { success && <Text style={style.success}>{success}</Text>}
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
  }
});