import { View, Text, StyleSheet, useColorScheme, Alert, Platform, TouchableOpacity } from "react-native";
import { Link, router, useRouter } from "expo-router";
import LikeButton from "./LikeButton";
import ReverseButton from "./ReverseButton";
import { Colors } from "@/constants/Colors";
import { Workout } from "@/types/Types";
import {useEffect, useState} from 'react';
import { useSession } from "@/components/auth/ctx";
import { API_HOST } from "@/api.config";
import MenuButton from "./MenuButton";
import { Menu, MenuOption, MenuOptions, MenuTrigger } from "react-native-popup-menu";
import { Image } from "expo-image";
import Button from "./Button";
import { useAuthFetch } from "@/hooks/useAuthFetch";

type SingleWorkoutProps = {
  workout: Workout;
  showViewProfile?: boolean;
  showAddToLog?: boolean;
  onAddToLog?: () => void;
  showRemoveEntry?: boolean;
  onRemoveEntry?: () => void;
  showUpdateLog?: boolean;
  onUpdateLog?: () => void;
  showOptions?: boolean;
  showAddExerciseToWorkout?: boolean;
  onAddExerciseToWorkout?: () => void;
  showLikeButton?: boolean;
  showLogOnly?: boolean;
  onShowLogOnly?: () => void;
};

// This is a generic custom workout card component that can be used throughout the app.
export default function SingleWorkout({ 
  workout, 
  showViewProfile = true, 
  showAddToLog = false, 
  showRemoveEntry = false,
  showUpdateLog = false,
  onAddToLog = () => {},
  onRemoveEntry = () => {},
  onUpdateLog = () => {},
  showOptions = true,
  showAddExerciseToWorkout = false,
  showLikeButton = true,
  onAddExerciseToWorkout = () => {},
  showLogOnly = false,
  onShowLogOnly = () => {}
}: SingleWorkoutProps) {
  const router = useRouter();
  const [likeCount, setLikeCount] = useState(workout.favoritesCount ?? 0); 
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  const { session, user, updateUser } = useSession();
  const [liked, setLiked] = useState(user?.favoriteWorkouts?.some((favWorkout) => favWorkout._id === workout._id) ?? false);
  const [showModal, setShowModal] = useState(false);
  const colorScheme = useColorScheme();
  
  const workoutTheme = colorScheme === "light" ? style.lightTheme : style.darkTheme;
  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;
  const nameColor = colorScheme === "light" ? style.lightThemeName : style.darkThemeName;
  const PlaceholderImage = require('@/assets/images/react-logo.png');

  const authFetch = useAuthFetch();

  useEffect(() => {
    const isFavorite = user?.favoriteWorkouts?.some((favWorkout) => favWorkout._id === workout._id) ?? false;
    setLiked(isFavorite);
  }
  , [user, workout._id]);


  const handleLikePress = async () => {
    try {
      const response = await authFetch(`${API_HOST}/api/user/favorite`, {
        method: "POST",
        headers: {
          "Content-type": "application/json",
          "Authorization": `Bearer ${session}`
        },
        body: JSON.stringify({
          workoutId: workout._id,
        }),
      });
      if (response.ok) {
        const updatedWorkout = await response.json();
        setLiked(!liked);
        setLikeCount(updatedWorkout.workout.favoritesCount);
        // if the workout is not already in the user's favorites, add it to the list
        if (!user?.favoriteWorkouts?.some((favWorkout) => favWorkout._id === workout._id)) {
          updateUser({
            ...user,
            // grab the existing user favorites and if its undefined then set it to an empty list with the new liked workout
            favoriteWorkouts: [...(user?.favoriteWorkouts ?? []), updatedWorkout.workout]
          });
        }
        // if the workout is already in the user's favorites, remove it from the list 
        else {
          updateUser({
            ...user,
            // filter through the favorite workout and keep every workout except for the favorite one since its no longer liked
            favoriteWorkouts: user?.favoriteWorkouts.filter((favWorkout) => favWorkout._id !== workout._id)
          });
        }
      } else {
        const errorData = await response.json();
        setError(errorData.message || "Failed to update favorite");
      }
    } catch (error) {
      setError("Error while updating favorite!"+error);
    }
  };

  return (
    <View style={[style.workoutItem, workoutTheme]}>
      
      <View style={style.topRow}>
        <Text style={[style.workoutName, textColor]}>{workout.name}</Text>
        {user?.username === workout.user.username && showOptions ? <OptionsMenu workout={workout} session={session} setError={setError} setSuccess={setSuccess} setShowModal={setShowModal} /> : null}
      </View>

      <View style={style.topRow}>
        <View style={style.link}>
          <Link href={`/profiles?userId=${workout.user._id}`}>
            <Image 
              source={workout.user.imageUrl ? { uri: workout.user.imageUrl } : PlaceholderImage} 
              style={{ width: 50, height: 50, borderRadius: 100 }}
            />
          </Link>
          <Link style={[textColor, { fontFamily: 'Outfit' }]} href={`/profiles?userId=${workout.user._id}`}>
            <Text style={[style.authorUsername, nameColor]}>{workout.user.username}</Text>
          </Link>
        </View>
        {
          showLikeButton && 
          <View style={style.likeContainer}>
            <Text style={[style.likeCount, textColor]}>{likeCount}</Text>
            {session ? <LikeButton liked={liked} onPress={handleLikePress} /> : <Text style={[textColor, { fontSize: 18 }]}>  Likes</Text>}
          </View>
        }
      </View>
    
      <Text style={[textColor, { fontFamily: 'Outfit' }]}>{workout.description}</Text>
      {error && <Text style={style.errorText}>{error}</Text>}
      {success && <Text style={style.successText}>{success}</Text>}
      {
        showLogOnly ? 
        <ReverseButton text="View log" onPress={onShowLogOnly}/>
        :
        <ReverseButton
          text="View Details"
          onPress={() => router.push(`/workouts/workout?id=${workout._id}`)}
        />
      }

      { !!showModal && <DeleteModal setShowModal={setShowModal} workout={workout} session={session} setSuccess={setSuccess} setError={setError} /> }
      { !!showAddToLog && <ReverseButton text="Add to progression" onPress={onAddToLog} />  }
      { !!showRemoveEntry && <ReverseButton text="Remove log entry" onPress={onRemoveEntry}/> }
      { !!showUpdateLog && <ReverseButton text="Update log entry" onPress={onUpdateLog} /> }
      { !!showAddExerciseToWorkout && <ReverseButton text="Add exercise to workout" onPress={onAddExerciseToWorkout} />}
    </View>
  );
}

function OptionsMenu({ workout, session, setError, setSuccess, setShowModal }: { workout: any, session: string | null | undefined, setError: any, setSuccess: any, setShowModal: any }) {
  const colorScheme = useColorScheme();
  const menuTheme = colorScheme === "light" ? optionsLightTheme : optionsDarkTheme;
  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;
  
  const handleDeleteMobile = async () => {
    Alert.alert("Delete Workout", "Are you sure you want to delete this workout?", [
      {
        text: "Delete",
        onPress: async () => await deleteWorkout(workout, session, setSuccess, setError)
      },
      {
        text: "Cancel",
        onPress: () => {}
      }
    ], { cancelable: true })
  };

  const handleDeleteWeb = async () => {
    setShowModal(true);
  };

  const handleDelete = Platform.OS === "web" ? handleDeleteWeb : handleDeleteMobile;

  const handleEdit = async () => {
    router.push(`/workouts/edit?workout=${workout._id}`);
  };

  return (
    <Menu>
      <MenuTrigger>
        <MenuButton />
      </MenuTrigger>

      <MenuOptions customStyles={menuTheme}>
        <MenuOption onSelect={handleEdit}>
          <Text style={[textColor, style.optionsText]}>Edit</Text>
        </MenuOption>
        <MenuOption onSelect={handleDelete}>
          <Text style={[textColor, style.optionsText, { color: "red" }]}>Delete</Text>
        </MenuOption>
      </MenuOptions>
    </Menu>
  )
}

const deleteWorkout = async (workout: any, session: any, setSuccess: any, setError: any) => {  
  try {
    const response = await fetch(`${API_HOST}/api/workouts/delete/${workout._id}`, {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${session}`
      }
    });

    if (response.ok) {
      setSuccess("Workout deleted successfully.");
    }
  } catch (error) {
    setError((error as Error).message);
  }
};

function DeleteModal({setShowModal, workout, session, setSuccess, setError}: any) {
  const colorScheme = useColorScheme();
  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;

  const removeWorkout = async () => {
    await deleteWorkout(workout, session, setSuccess, setError);
    setShowModal(false);
  }

  return (
    <div style={style.modal}>
      <Text style={textColor}>Are you sure you want to delete this workout?</Text>
      <div style={style.buttons}>
        <Button text="Cancel" onPress={() => setShowModal(false)} />
        <TouchableOpacity style={[style.submit, { backgroundColor: "red" }]} onPress={async () => await removeWorkout()}>
          <Text style={style.deleteText}>Delete</Text>
        </TouchableOpacity>
      </div>
    </div>
  )
}

const style = StyleSheet.create({
  link: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    height: '100%',
    gap: 5
  },
  topRow: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  workoutName: {
    fontSize: 22,
    fontWeight: "bold",
    fontFamily: 'Satoshi'
  },
  workoutItem: {
    width:"100%",
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    marginTop: 10,
    padding: 10,
    borderWidth: 2,
    borderRadius: 8
  },
  exerciseTitle: {
    fontSize: 18,
    fontWeight: "bold",
    fontFamily: 'Satoshi'
  },
  exerciseDetails: {
    fontSize: 14,
    color: "#666",
    marginVertical: 5,
  },
  menuTheme: {
    backgroundColor: Colors.black
  },
  lightTheme: {
    backgroundColor: Colors.white,
    borderColor: Colors.light.border,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  darkTheme: {
    backgroundColor: Colors.dark.card,
    borderColor: Colors.dark.border,
    shadowColor: Colors.white,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  lightThemeText: {
    color: Colors.black,
    fontFamily: "Outfit"
  },
  darkThemeText: {
    color: Colors.white,
    fontFamily: "Outfit"
  },
  lightThemeName: {
    color: Colors.light.tint
  },
  darkThemeName: {
    color: Colors.dark.light
  },
  likeContainer: {
    flexDirection: "row",
    alignItems: "center"
  },
  likeCount: {
    fontSize: 18
  },
  errorText: {
    color: "red",
    marginTop: 10,
    fontSize: 14,
  },
  successText: {
    color: "green",
    marginTop: 10,
    fontSize: 14,
  },
  authorUsername: {
    fontWeight: "bold",
  },
  optionsText: {
    fontSize: 18,
    fontWeight: "bold",
    margin: 5
  },
  modal: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    top: 0,
    left: 0,
    borderRadius: 8,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    backdropFilter: 'blur(5px)',
    gap: 10
  },
  buttons: {
    display: 'flex',
    justifyContent: 'center',
    gap: 10
  },
  submit: {
    width: '100%',
    height: 40,
    color: 'blue',
    borderRadius: 10,
    textAlign: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: {
    fontFamily: 'Outfit',
    fontSize: 15,
    fontWeight: 'bold',
    color: Colors.white
  }
});

const optionsLightTheme = StyleSheet.create({
  optionsWrapper: style.lightTheme,
  text: {
    color: Colors.white
  }
});

const optionsDarkTheme = StyleSheet.create({
  optionsWrapper: style.darkTheme,
  text: {
    color: Colors.white
  }
});
