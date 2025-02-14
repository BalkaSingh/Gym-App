import { ReactNode } from "react";
import { StyleSheet, ScrollView } from "react-native";

type ContainerProps = {
  children: ReactNode
}

export default function Container({children}: ContainerProps) {
  return (
    <ScrollView contentContainerStyle={style.container}>{children}</ScrollView>
  );
}

const style = StyleSheet.create({
  container: {
    width: '100%',
    padding: 25
  },
})