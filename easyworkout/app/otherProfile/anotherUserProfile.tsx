import { useLocalSearchParams } from "expo-router";
import { Text } from "react-native";

export default function AnotherUserProfile() {
  const { userId } = useLocalSearchParams();

  return (
    <Text>{userId}</Text>
  );
}