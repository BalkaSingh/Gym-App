import Button from "../../components/ui/Button";
import Container from "../../components/ui/Container";
import FormInput from "../../components/ui/FormInput";
import Loading from "../../components/ui/Loading";
import PageHeading from "../../components/ui/PageHeading";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { StyleSheet, Text } from "react-native";

type LoginFormData = {
  username: string;
  password: string;
}

export default function LoginScreen() {
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<string>("");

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
      const response = await fetch("http://10.0.2.2:8080/auth/login", {
        method: "POST",
        body: JSON.stringify(data),
        headers: {
          "Content-type": "application/json"
        }
      });
      await response.json();
      setSuccess("Successfully logged in user");
      if (response.status === 401) {
        throw new Error("Invalid credentials (username or password)");
      }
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
    <Container>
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
      <Button text="login" onPress={handleSubmit(onSubmit)} />
      { errors.username && <Text style={style.error}>Username is required</Text> }
      { errors.password && <Text style={style.error}>Password is required</Text> }
      { error && <Text style={style.error}>{error}</Text>} 
      { success && <Text style={style.success}>{success}</Text>}
    </Container>
  );
}

const style = StyleSheet.create({
  error: {
    color: "red",
    fontSize: 15
  },
  success: {
    color: "green",
    fontSize: 15
  }
});