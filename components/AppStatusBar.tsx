// components/AppStatusBar.tsx
import { StatusBar } from "expo-status-bar";
import React from "react";
import { StyleSheet, View } from "react-native";
import Colors from "../constants/Colors";
import { getStatusBarHeight } from "../utils/responsive";

interface AppStatusBarProps {
  backgroundColor?: string;
  barStyle?: "light" | "dark" | "auto";
  translucent?: boolean;
}

const AppStatusBar: React.FC<AppStatusBarProps> = ({
  backgroundColor = Colors.dark.background, // Match app dark background
  barStyle = "dark",
  translucent = false,
}) => {
  return (
    <View
      style={[
        styles.statusBar,
        {
          backgroundColor,
          height: getStatusBarHeight(),
        },
      ]}
    >
      <StatusBar style={barStyle} translucent={translucent} />
    </View>
  );
};

const styles = StyleSheet.create({
  statusBar: {
    width: "100%",
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
  },
});

export default AppStatusBar;
