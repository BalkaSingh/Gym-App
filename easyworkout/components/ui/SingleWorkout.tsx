import { View, Text, StyleSheet } from "react-native";
import { Link, useRouter } from "expo-router";
import Button from "./Button";
import LikeButton from "./HeartButton";
import ReverseButton from "./ReverseButton";
import {useState} from 'react';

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
    favoriteCount: number;
  },
  showViewProfile?: boolean
};

export default function SingleWorkout({ workout, showViewProfile = true }: SingleWorkoutProps) {
  const router = useRouter();
  const [liked, setLiked] = useState(false); // State to track like status
  const [likeCount, setLikeCount] = useState(workout.favoriteCount); // Track like count

  // Handle like button press
  const handleLikePress = () => {
    setLiked(!liked);
    setLikeCount(liked ? likeCount - 1 : likeCount + 1); // Update like count
  };

  return (
    <View style={styles.workoutItem}>
      <Text style={styles.workoutName}>{workout.name}</Text>
      <Link href="./index">User: {workout.user.username}</Link>
      {workout.exercises.map((exercise, index) => (
        <View key={index}>
          <Text style={styles.exerciseTitle}>
            {typeof exercise.exercise === "string"
              ? `Exercise ID: ${exercise.exercise}` // Display the ID if it's a string
              : exercise.exercise.title} {/* Display the title if it's an object */}
          </Text>
          <Text style={styles.exerciseDetails}>
            {`Sets: ${exercise.sets}, Reps: ${exercise.reps}`}
            {exercise.weight && `, Weight: ${exercise.weight}`}
          </Text>
        </View>
      ))}
      <View style={styles.likeContainer}>
        <LikeButton onPress={handleLikePress} /> {/* LikeButton for adding workout to favorites */}
        <Text style={styles.likeCount}>Likes: {likeCount}</Text> {/* Display the like count */}
      </View>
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
});