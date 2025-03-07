import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import Button from "./Button";
import LikeButton from "./HeartButton";
import ReverseButton from "./ReverseButton";
import {useState} from 'react';
import { useSession } from "@/components/auth/ctx";
import { API_HOST } from "@/api.config";

type User = {
  _id: string;
  username: string;
  imageUrl?: string;
};

type Exercise = {
  _id: string;
  title: string;
  description: string;
  type: string;
  bodyPart: string;
  equipment: string;
  level: string;
};

type SingleWorkoutProps = {
  workout: {
    _id: string;
    name: string;
    user: User;
    exercises: {
      exercise: Exercise;
      sets: number;
      reps: number;
      weight?: number;
    }[];
    favoriteCount?: number;
  },
  showViewProfile?: boolean
};

export default function SingleWorkout({ workout, showViewProfile = true }: SingleWorkoutProps) {
  const router = useRouter();
  const [liked, setLiked] = useState(false); 
  const [likeCount, setLikeCount] = useState(workout.favoriteCount ?? 0); 
  const [error, setError] = useState<string>("");
  const { session } = useSession();

  const handleLikePress = async () => {
    try {
      const response = await fetch(`${API_HOST}/user/favorite`, {
        method: "POST",
        headers: {
          "Content-type": "application/json",
          "Authorization": `Bearer ${session}`
        },
        body: JSON.stringify({
          workoutId: workout._id,
        }),
      });

      const text = await response.text();
      console.log("Raw response:", text);  

      const jsonResponse = JSON.parse(text);
      console.log("JSON response:", jsonResponse);
      
      if (response.ok) {
        setLiked(!liked);
        setLikeCount(liked ? likeCount - 1 : likeCount + 1);
      } else {
        const errorData = await response.json();
        setError(errorData.message || "Failed to update favorite");
      }
    } catch (error) {
      setError("Error while updating favorite!"+error);
    }
  };

  return (
    <View style={styles.workoutItem}>
      <Text style={styles.workoutName}>{workout.name}</Text>
      <Text>User: {workout.user.username}</Text>
      {workout.exercises.map((exercise, index) => (
        <View key={index}>
          <Text style={styles.exerciseTitle}>
            {exercise.exercise.title}
          </Text>
          <Text style={styles.exerciseDetails}>
            {`Sets: ${exercise.sets}, Reps: ${exercise.reps}`}
            {exercise.weight && `, Weight: ${exercise.weight}`}
          </Text>
        </View>
      ))}
      <View style={styles.likeContainer}>
        <LikeButton onPress={handleLikePress} />
        <Text style={styles.likeCount}>Likes: {likeCount}</Text>
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
       <ReverseButton
            text="View Details"
            onPress={() => router.push(`/workouts/workout?id=${workout._id}`)}
        />
        {
          showViewProfile && <ReverseButton 
            text="View Profile"
            onPress={() => router.push(`/otherProfile/anotherUserProfile?userId=${workout.user._id}`)}
          />
        }
    </View>
  );
}

const styles = StyleSheet.create({
  workoutName: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 10,
  },
  workoutItem: {
    marginTop: 10,
    width: "100%",
    padding: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    backgroundColor: "#fff",
  },
  exerciseTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  exerciseDetails: {
    fontSize: 14,
    color: "#666",
    marginVertical: 5,
  },
  likeContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 10,
  },
  likeCount: {
    fontSize: 16,
    color: "#666",
    marginLeft: 10,
  },
  errorText: {
    color: "red",
    marginTop: 10,
    fontSize: 14,
  },
});