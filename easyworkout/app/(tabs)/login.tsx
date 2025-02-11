import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { TextInput, View, StyleSheet, TouchableOpacity, Text, SafeAreaView, ActivityIndicator } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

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
      <SafeAreaProvider style={style.container}>
        <SafeAreaView>
          <ActivityIndicator size="large" color="#00000" />
        </SafeAreaView>
      </SafeAreaProvider>
    )
  }

  return (
    <View style={style.container}>
      
      <Controller 
        control={control} 
        rules={{ required: true }} 
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={style.input}
            placeholder="Enter username"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
          />
        )}
        name="username"
      />
      
      <Controller 
        control={control} 
        rules={{ required: true }} 
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={style.input}
            placeholder="Enter password"
            onBlur={onBlur}
            secureTextEntry={true}
            onChangeText={onChange}
            value={value}
          />
        )}
        name="password"
      />
      
      <TouchableOpacity style={style.submit} onPress={handleSubmit(onSubmit)}>
        <Text style={style.login}>Login</Text>
      </TouchableOpacity>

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
  input: {
    width: '100%',
    height: 50,
    backgroundColor: '#ffffff',
    fontSize: 16,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 10
  },
  submit: {
    width: '75%',
    height: 40,
    backgroundColor: 'blue',
    color: 'white',
    borderRadius: 10,
    textAlign: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  login: {
    color: '#ffffff',
    fontSize: 15
  },
  error: {
    color: 'red',
    fontSize: 15
  }
});