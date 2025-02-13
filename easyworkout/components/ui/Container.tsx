import { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

type ContainerProps = {
  children: ReactNode
}

export default function Container({children}: ContainerProps) {
  return (
    <View style={style.container}>{children}</View>
  );
}

const style = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 50
  },
})