// app/SplashScreen.tsx

import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef } from "react";
import { Animated, Easing, Image, StyleSheet, Text, View } from "react-native";
import Colors from "../constants/Colors";

interface SplashScreenProps {
  onFinish: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      // Fade + Scale
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        useNativeDriver: true,
      }),

      // Slide up
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 900,
        easing: Easing.out(Easing.exp),
        useNativeDriver: true,
      }),

      // Progress
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 2500,
        useNativeDriver: false,
      }),
    ]).start();

    // Navigate after delay
    const timer = setTimeout(() => {
      onFinish();
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <View style={styles.container}>
      {/* Background Gradient */}
      <LinearGradient
        colors={[
          Colors.dark.gradientStart,
          Colors.dark.background,
          Colors.dark.gradientEnd,
        ]}
        style={StyleSheet.absoluteFill}
      />

      {/* Animated Content */}
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }, { translateY: slideAnim }],
          },
        ]}
      >
        {/* App Icon */}
        <View style={styles.imageWrapper}>
          <View style={styles.glow} />
          <Image
            source={require("../../assets/images/splash-icon.png")}
            style={styles.image}
          />
        </View>

        {/* App Name */}
        <Text style={styles.title}>نغم السودان</Text>

        {/* Tagline */}
        <Text style={styles.subtitle}>كل نغم السودان في مكان واحد 🎧</Text>

        <Text style={{ color: Colors.dark.text, marginBottom: 26 }}>
          عيش الطرب السوداني 🎧
        </Text>

        {/* Progress */}
        <View style={styles.progressContainer}>
          <View style={styles.progressTrack}>
            <Animated.View
              style={[styles.progressFill, { width: progressWidth }]}
            />
          </View>
          <Text style={styles.loading}>جاري التحميل...</Text>
        </View>
      </Animated.View>
    </View>
  );
};

export default SplashScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F0F14",
    justifyContent: "center",
    alignItems: "center",
  },

  content: {
    alignItems: "center",
  },

  imageWrapper: {
    marginBottom: 30,
    alignItems: "center",
    justifyContent: "center",
  },

  glow: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 20,
    backgroundColor: "#FF9F1C20",
  },

  image: {
    width: 160,
    height: 160,
    borderRadius: 20,
  },

  title: {
    fontSize: 42,
    color: "#FFFFFF",
    fontFamily: "Amiri_700Bold",
    marginBottom: 10,
    textShadowColor: "#FF9F1C55",
    textShadowRadius: 15,
  },

  subtitle: {
    fontSize: 18,
    color: "#CCCCCC",
    marginBottom: 16,
    fontFamily: "Amiri_400Regular",
  },

  progressContainer: {
    width: 200,
    alignItems: "center",
  },

  progressTrack: {
    width: "100%",
    height: 3,
    backgroundColor: "#333",
    borderRadius: 2,
    overflow: "hidden",
    marginBottom: 10,
  },

  progressFill: {
    height: "100%",
    backgroundColor: "#FF9F1C",
  },

  loading: {
    color: "#AAAAAA",
    fontSize: 14,
  },
});
