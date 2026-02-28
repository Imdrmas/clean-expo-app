import React from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { ThemedView } from "./ThemedView";

type Props = {
  children: React.ReactNode;
  headerImage: React.ReactNode;
  headerBackgroundColor?: { light: string; dark: string };
};

export default function ParallaxScrollView({
  children,
  headerImage,
  headerBackgroundColor = { light: "#D0D0D0", dark: "#353636" },
}: Props) {
  const { height } = useWindowDimensions();
  const headerHeight = height * 0.3;

  return (
    <ThemedView style={styles.container}>
      <ScrollView>
        <View
          style={[
            styles.header,
            {
              height: headerHeight,
              backgroundColor: headerBackgroundColor.light,
            },
          ]}
        >
          {headerImage}
        </View>

        <ThemedView style={styles.content}>{children}</ThemedView>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    overflow: "hidden",
  },
  content: {
    flex: 1,
    padding: 16,
    gap: 16,
    overflow: "hidden",
  },
});
