import FormInput from "../../components/ui/FormInput";
import Loading from "../../components/ui/Loading";
import Button from "../..//components/ui/Button";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { StyleSheet, View } from "react-native";
import PageHeading from "../../components/ui/PageHeading";
import Container from "../../components/ui/Container";
import SuccessMessage from "../../components/ui/SuccessMessage";
import ErrorMessage from "../../components/ui/ErrorMessage";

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
    <Container>
      <View style={style.registerContainer}>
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
        { errors.username && <ErrorMessage message="Username is required" /> }
        { errors.password && <ErrorMessage message="Password is required" /> }
        { error && <ErrorMessage message={error} /> } 
        { success && <SuccessMessage message="Successfully registered user"/>}
      </View>
  </Container>
  );
}

const style = StyleSheet.create({
  registerContainer: {
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  }
});