import { StyleSheet, View, Text, TouchableOpacity, useColorScheme, Platform } from "react-native";
import { useSession } from "@/components/auth/ctx";
import { Image } from 'expo-image';
import Button from "@/components/ui/Button";
import ReverseButton from "@/components/ui/ReverseButton";
import { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import Loading from "@/components/ui/Loading";
import ErrorMessage from "@/components/ui/ErrorMessage";
import FormInput from "@/components/ui/FormInput";
import SuccessMessage from "@/components/ui/SuccessMessage";
import { Redirect } from "expo-router";
import { ImagePickerResult, launchImageLibraryAsync } from "expo-image-picker"
import { API_HOST } from "@/api.config";
import Container from "@/components/ui/Container";
import { Colors } from "@/constants/Colors";
import { useAuthFetch } from "@/hooks/useAuthFetch";

// need to use require as import does not work well for getting images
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

// corresponds to /profile/edit
export default function ProfileScreen() {
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<string>("");
  const { session, signOut, isLoading, user, updateUser } = useSession();

  const colorScheme = useColorScheme();
  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;
  const authFetch = useAuthFetch();

  // each form needs its own useForm hook
  const {
    control : controlProfilePic,
    handleSubmit : handleSubmitProfilePic,
    formState: { errors : errorsProfilePic }
  } = useForm({});

  const { 
    control : controlPassword, 
    handleSubmit : handleSubmitPassword, 
    formState: { errors : errorsPassword } 
  } = useForm<PasswordFormData>({
    defaultValues: {
      oldPassword: "",
      newPassword: "",
    },
  });

  if (loading || isLoading) {
    return <Loading size="large"/>
  }  
  
  // If they are not authenticated, redirect them to the login page
  if (!session) {
      // On web, static rendering will stop here as the user is not authenticated
      // in the headless Node process that the pages are rendered in.
      return <Redirect href="/login" />;
  }

  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

  // Combination of onSubmit and openGallery function from POC
  const onProfilePicSubmit: SubmitHandler<any> = async (data): Promise<void> => {
    setError("");
    const result: ImagePickerResult = await launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 1
    });

    // if the user cancels the image picker
    if (result.canceled) {
      setError("You did not pick an image");
      return;
    }

    // the image is stored in the first asset as it could theoretically be multiple
    let img = result.assets[0];

    // Restrict file size
    if (img.fileSize && img.fileSize >= MAX_FILE_SIZE) {
      setError("File size must be 5MB or less !");
      return;
    }

    const file = {
      uri: img.uri,
      name: img.fileName || "image.jpg",
      type: img.mimeType || "image/jpeg"
    }
    
    try {
      setLoading(true);
      const formData = new FormData();

      // Create a blob of the image to send it to the backend (web only)
      const blobResponse = await fetch(file.uri);
      const blob = await blobResponse.blob();

      // form needs to be in a very specific format for the backend to accept it
      formData.append('username', user?.username!);

      if (Platform.OS === "web") {
        formData.append('file', blob, file.name);
      } else {
        formData.append('file', {
          uri: img?.uri,
          name: img?.fileName || "upload.jpg",
          type: img?.mimeType || "image/jpeg"
        } as any);
      }

      const response = await authFetch(`${API_HOST}/api/user/upload`, {
        method: "PUT",
        body: formData
      });
      if (!response.ok) {
        throw new Error("Something went wrong uploading the image and name");
      }
      
      // update the user in the session's profile pic to avoid an extra fetch
      // cheecky little optimization hihi
      updateUser({
        imageUrl: img.uri,
      });
      setSuccess("Successfully uploaded name and profile");
    } catch (e: any) {
      console.error(e);
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const onPasswordFormSubmit = async (data: PasswordFormData): Promise<void> => {
    setError("");
    setLoading(true);
    if (!user?.username) {
      setError("Username not found");
      setLoading(false);
      signOut();
      return;
    }
    // construct the params to include username in the request as it is not inside data
    const params : PasswordRouteParams = {
      username: user?.username,
      oldPassword: data.oldPassword,
      newPassword: data.newPassword
    };
    try {
      const response = await authFetch(`${API_HOST}/api/user/password`, {
        method: "PUT",
        body: JSON.stringify(params),
        headers: {
          "Content-type": "application/json"
        }
      });
      const json = await response.json();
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
    <Container>
      <View style={style.container}>
          <View style={style.profile}>
              <View style={style.profileInfo}>
                  {/* if no profile pic then use the default */}
                  <TouchableOpacity onPress={handleSubmitProfilePic(onProfilePicSubmit)}>
                    <Image 
                      source={user?.imageUrl ? { uri: user.imageUrl } : PlaceholderImage} 
                      style={{ width: 120, height: 120, borderRadius: 100 }} 
                      cachePolicy={'none'}
                    />
                  </TouchableOpacity>
                  <Text style={[style.username, textColor]}>{user?.username}</Text>
              </View>
              <ReverseButton text="Sign Out" onPress={signOut} width="20" />
          </View>
          <Text style={[style.sectionHeading, textColor]}>Edit Profile</Text>
          <FormInput 
            control={controlPassword}
            rules={{ required: true }}
            placeholder="Enter old password"
            name="oldPassword"
            secureTextEntry={true}
            width="30"
          />
          <FormInput 
            control={controlPassword}
            rules={{ required: true }}
            placeholder="Enter new password"
            name="newPassword"
            secureTextEntry={true}
            width="30"
          />
          <Button text="Change Password" onPress={handleSubmitPassword(onPasswordFormSubmit)} width="20" />
          { errorsPassword.oldPassword && <ErrorMessage message="Old Password is required"/> }
          { errorsPassword.newPassword && <ErrorMessage message="New Password is required"/> }
          { error && <ErrorMessage message={error}/> } 
          { success && <SuccessMessage message={success}/>}
      </View>
    </Container>
  );
}

const style = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 50,
    gap: 20
  },
  profile: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingBottom: 40,
    gap: 10,
  },
  profileInfo: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 20
  },
  username: {
    display: 'flex',
    fontSize: 25,
    fontWeight: 'bold',
    fontFamily: 'Outfit'
  },
  sectionHeading: {
    display: 'flex',
    fontSize: 20,
    fontWeight: 'bold',
    fontFamily: 'Satoshi'
  },
  lightThemeText: {
    color: Colors.black
  },
  darkThemeText: {
    color: Colors.white
  }
})
