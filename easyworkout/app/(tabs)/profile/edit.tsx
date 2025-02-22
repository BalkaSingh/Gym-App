import { StyleSheet, View, Text } from "react-native";
import { useSession } from "@/components/auth/ctx";
import { Image } from 'expo-image';
import { useStorageState } from "@/hooks/useStorageState";
import Button from "@/components/ui/Button";
import ReverseButton from "@/components/ui/ReverseButton";
import { useState } from "react";
import { useForm } from "react-hook-form";
import Loading from "@/components/ui/Loading";
import ErrorMessage from "@/components/ui/ErrorMessage";
import FormInput from "@/components/ui/FormInput";
import SuccessMessage from "@/components/ui/SuccessMessage";
import { Redirect } from "expo-router";

const PlaceholderImage = require('@/assets/images/react-logo.png');

type PasswordFormData = {
  oldPassword: string;
  newPassword: string;
}

type PasswordRouteParams = {
  username: string;
  oldPassword: string;
  newPassword: string;
}

export default function ProfileScreen() {
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<string>("");
  const { session, isLoading, signOut } = useSession();
  const [ [usernameIsLoading, storedUsername], setUsername ] = useStorageState('username');

  const { 
    control, 
    handleSubmit, 
    formState: { errors } 
  } = useForm<PasswordFormData>({
    defaultValues: {
      oldPassword: "",
      newPassword: "",
    },
  });

  if (loading) {
    return <Loading size="large" color="#000000"/>
  }  
  
  // If they are not authenticated, redirect them to the login page
  if (!session) {
      // On web, static rendering will stop here as the user is not authenticated
      // in the headless Node process that the pages are rendered in.
      return <Redirect href="/login" />;
  }

  const onSubmit = async (data: PasswordFormData): Promise<void> => {
    setError("");
    setLoading(true);
    if (!storedUsername) {
      setError("Username not found");
      setLoading(false);
      signOut();
      return;
    }
    console.log("DATA", data);
    const params : PasswordRouteParams = {
      username: storedUsername,
      oldPassword: data.oldPassword,
      newPassword: data.newPassword
    }
    console.log("PARAMS", params);
    try {
      const response = await fetch("http://10.0.2.2:8080/user/password", {
        method: "PUT",
        body: JSON.stringify(params),
        headers: {
          "Content-type": "application/json"
        }
      });
      const json = await response.json();
      console.log(response.status);
      if (response.status === 500) {
        throw new Error("Server error");
      }
      if (response.status !== 200) {
        throw new Error(json.message);
      }

      setSuccess("Password updated");
    } catch (error: any) {
      if (error as Error) {
        setError(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={style.container}>
        <View style={style.profile}>
            <View style={style.profileInfo}>
                <Image source={PlaceholderImage} style={{ width: 120, height: 120 }} />
                <Text style={style.username}>{storedUsername}</Text>
            </View>
            <ReverseButton text="Sign Out" onPress={signOut} />
        </View>
        <Text style={style.sectionHeading}>Edit Profile</Text>
        <FormInput 
          control={control}
          rules={{ required: true }}
          placeholder="Enter old password"
          name="oldPassword"
          secureTextEntry={true}
        />
        <FormInput 
          control={control}
          rules={{ required: true }}
          placeholder="Enter new password"
          name="newPassword"
          secureTextEntry={true}
        />
        <Button text="Change Password" onPress={handleSubmit(onSubmit)} />
        { errors.oldPassword && <ErrorMessage message="Old Password is required"/> }
        { errors.newPassword && <ErrorMessage message="New Password is required"/> }
        { error && <ErrorMessage message={error}/> } 
        { success && <SuccessMessage message="Successfully updated password"/>}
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
    padding: 50
  },
  profile: {
    display: 'flex',
    width: '100%',
    paddingBottom: 40,
    gap: 10,
    
  },
  profileInfo: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    
  },
  username: {
    display: 'flex',
    fontSize: 25,
    fontWeight: 'bold',
  },
  sectionHeading: {
    display: 'flex',
    fontSize: 20,
    fontWeight: 'bold',
  }
})