import { useLocalSearchParams } from "expo-router";
import { Text, StyleSheet, View, TouchableOpacity } from "react-native";
import { Image } from 'expo-image';
import SingleWorkout from "@/components/ui/SingleWorkout";
import Container from "@/components/ui/Container";

const mock = {
  _id: 'userId',
  username: 'my_username',
  imageUrl: 'https://media.istockphoto.com/id/885234758/vector/male-avatar-profile-picture-silhouette-light-shadow.jpg?s=612x612&w=0&k=20&c=A3n5DppIvrBMcrUl_xeJDapWxPp0XnlG-6ySxkinZdU=',
  workouts: [
    {
      _id: "mock1",
      name: "Full Body Workout",
      exercises: [
        {
          exercise: {
            _id: "mockEx1",
            title: "Push-ups",
            description: "A classic bodyweight exercise.",
            type: "Strength",
            bodyPart: "Chest",
            equipment: "Bodyweight",
            level: "Beginner",
          },
          sets: 3,
          reps: 12,
        },
        {
          exercise: {
            _id: "mockEx2",
            title: "Squats",
            description: "A lower body exercise.",
            type: "Strength",
            bodyPart: "Legs",
            equipment: "Bodyweight",
            level: "Beginner",
          },
          sets: 4,
          reps: 10,
        },
      ],
      user: "mockUser1",
      isPublic: true,
    },{
      _id: "mock1",
      name: "Full Body Workout",
      exercises: [
        {
          exercise: {
            _id: "mockEx1",
            title: "Push-ups",
            description: "A classic bodyweight exercise.",
            type: "Strength",
            bodyPart: "Chest",
            equipment: "Bodyweight",
            level: "Beginner",
          },
          sets: 3,
          reps: 12,
        },
        {
          exercise: {
            _id: "mockEx2",
            title: "Squats",
            description: "A lower body exercise.",
            type: "Strength",
            bodyPart: "Legs",
            equipment: "Bodyweight",
            level: "Beginner",
          },
          sets: 4,
          reps: 10,
        },
      ],
      user: "mockUser1",
      isPublic: true,
    },{
      _id: "mock1",
      name: "Full Body Workout",
      exercises: [
        {
          exercise: {
            _id: "mockEx1",
            title: "Push-ups",
            description: "A classic bodyweight exercise.",
            type: "Strength",
            bodyPart: "Chest",
            equipment: "Bodyweight",
            level: "Beginner",
          },
          sets: 3,
          reps: 12,
        },
        {
          exercise: {
            _id: "mockEx2",
            title: "Squats",
            description: "A lower body exercise.",
            type: "Strength",
            bodyPart: "Legs",
            equipment: "Bodyweight",
            level: "Beginner",
          },
          sets: 4,
          reps: 10,
        },
      ],
      user: "mockUser1",
      isPublic: true,
    },
  ]
}

export default function AnotherUserProfile() {
  // normally, we do a fetch request, and fetch user info using this ID
  const { userId } = useLocalSearchParams(); 
  return (
    <Container>
  <View style={style.container}>
        <View style={style.profile}>
            <View style={style.profileInfo}>
                  <Image 
                    source={mock.imageUrl} 
                    style={{ width: 120, height: 120, borderRadius: 100 }} 
                    cachePolicy={'none'}
                  />
                  <Text style={style.username}>{userId}</Text>
                  {
                    mock.workouts.map((w) => {
                      return <SingleWorkout key={w._id} workout={w} />
                    })
                  }
            </View>
        </View>
    </View>
    </Container>
  );
}

const style = StyleSheet.create({
  container: {
     },
  profile: {
   
  },
  profileInfo: {
   
    
  },
  username: {
  },
  sectionHeading: {
  }
})