import FormInput from "@/components/ui/FormInput";
import Loading from "@/components/ui/Loading";
import Button from "@/components/ui/Button";
import PageHeading from "@/components/ui/PageHeading";
import Container from "@/components/ui/Container";
import SuccessMessage from "@/components/ui/SuccessMessage";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { StyleSheet, View, Text, useColorScheme } from "react-native";
import { useRouter, useFocusEffect } from 'expo-router';
import { useSession } from "@/components/auth/ctx";
import { Colors } from "@/constants/Colors";

type RegisterFormData = {
  email: string;
  username: string;
  password: string;
  retypePassword: string;
  code: string;
}

export default function RegisterScreen() {
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<string>("");
  const [verificationCodeSent, setVerificationCodeSent] = useState<boolean>(false);
  const [emailIsVerified, setEmailIsVerified] = useState<boolean>(false);
  const [emailAndUsernameIsEditable, setEmailAndUsernameIsEditable] = useState<boolean>(true);
  const { register, getEmailCode, verifyEmailCode } = useSession();
  const router = useRouter();

  const { 
    control, 
    handleSubmit, 
    formState: { errors },
    reset,
    watch
  } = useForm<RegisterFormData>({
    defaultValues: {
      email: "",
      username: "",
      password: "",
      retypePassword: "",
      code: ""
    },
  });

  const colorScheme = useColorScheme();
  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;

  // Clear the form when page is focused to prevent leaks
  useFocusEffect(
    useCallback(() => {
      reset({ username: "", password: "", email: "", code: "", retypePassword: "" });
      setError("");
      setSuccess("");
      setLoading(false);
      setVerificationCodeSent(false);
      setEmailIsVerified(false);
      setEmailAndUsernameIsEditable(true);
    }, [])
  );

  const onSubmit = async (data: RegisterFormData): Promise<void> => {
    setError("");
    setLoading(true);
    try {
      await register(data);
      setSuccess("Successfully registered user");
      // if user registered successfully, go to home page
      router.replace('/')
    } catch (error: any) {
      if (error as Error) {
        setError(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  // handler for when the user clicks the verify email button
  const getEmailVerificationCode = async (data: RegisterFormData) => {
    setError("");
    setLoading(true);
    try {
      await getEmailCode(data.email, data.username);
      setSuccess("Email verification code has been sent");
      setVerificationCodeSent(true);
    } catch (error: any) {
      if (error as Error) {
        setError(error.message);
      }
    } finally {
      setLoading(false);
    }
  }

  // handler for when the user clicks the validate code button
  // this will verify the code sent to the user's email
  const validateEmailCode = async (data: RegisterFormData) => {
    setError("");
    setLoading(true);
    try {
      await verifyEmailCode(data.email, data.code);
      setSuccess("Email verification has been successful, you may now set a password");
      setEmailIsVerified(true);
      setEmailAndUsernameIsEditable(false);
    } catch (error: any) {
      if (error as Error) {
        setError(error.message);
      }
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <Loading size="large"/>
  }
  
  return (
    <Container>
      <View style={style.registerContainer}>
        <PageHeading text="Register"/>
        <FormInput
          control={control}
          rules={{ 
            required: true,
            pattern: {
              // regex for email validation found online
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Invalid email address"
            }
          }}
          placeholder="Enter your email"
          name="email"
          secureTextEntry={false}
          enabled={emailAndUsernameIsEditable}
          width="30"
        />
        <FormInput 
          control={control}
          rules={{ required: true }}
          placeholder="Enter username"
          name="username"
          secureTextEntry={false}
          enabled={emailAndUsernameIsEditable}
          width="30"
        />
        { emailIsVerified && (
          <>
            <FormInput 
              control={control} 
              rules={{ required: true }}
              placeholder="Enter password"
              name="password"
              secureTextEntry={true}
              width="30"
            />
            <FormInput 
              control={control}
              rules={{ 
                required: true, 
                validate: (value) => value === watch('password') || "Passwords do not match" 
              }}
              placeholder="Retype password"
              name="retypePassword"
              secureTextEntry={true}
              width="30"
            />
            <Button 
              text="Register" 
              onPress={handleSubmit(onSubmit)} 
              disabled={
                watch('email') === '' ||
                watch('username') === '' ||
                watch('password') === '' || 
                watch('retypePassword') === '' ||
                watch('password') !== watch('retypePassword')
              }
              width="20"
            />
          </>
        )}
        { !verificationCodeSent && <Button text="Verify email" onPress={handleSubmit(getEmailVerificationCode)} width="20" /> }
        { verificationCodeSent && !emailIsVerified && (
          <>
            <FormInput 
              control={control}
              rules={{ required: true }}
              placeholder="Enter verification code"
              name="code"
              secureTextEntry={false}
            />
            <Button text="Validate Code" onPress={handleSubmit(validateEmailCode)}/>
            
          </>
        )}
        { errors.username && <ErrorMessage message="Username is required" /> }
        { errors.password && <ErrorMessage message="Password is required" /> }
        { errors.email && <ErrorMessage message={errors.email.message || "Email is required"} /> }
        { error && <ErrorMessage message={error} /> } 
        { success && <SuccessMessage message={success}/>}
        <Text
          style={style.text}
          onPress={() => {
            router.replace('/login')
          }}>
          Already have an account? <Text style={textColor}>Login</Text>
      </Text>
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
