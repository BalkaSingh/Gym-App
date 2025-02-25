import PageHeading from "@/components/ui/PageHeading";
import { StyleSheet, View, Text } from "react-native";
import { useSession } from "@/components/auth/ctx";
import { Image } from 'expo-image';
import { useStorageState } from "@/hooks/useStorageState";
import Button from "@/components/ui/Button";
import ReverseButton from "@/components/ui/ReverseButton";
import Container from "@/components/ui/Container";
import { Redirect, router } from "expo-router";
import Loading from '@/components/ui/Loading';
import PlusButton from "@/components/ui/PlusButton";


export default function CreateWorkoutScreen() {
    return (
        <View style={style.container}>
            <Text style={style.sectionHeading}>Create a Workout</Text>
            <Container>
            <Text>Workout creation form will be displayed here.</Text>
            </Container>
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