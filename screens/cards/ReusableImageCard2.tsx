// components/cards/ReusableImageCard.tsx
import { OptimizedImage } from "@/src/components/home/OptimizedImage";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";

interface ReusableImageCardProps {
  imageUrl: string;
  route: string;
  cardHeight?: number;
  title?: string;
  description?: string;
  marginTop?: number;
  marginBottom?: number;
}

export const ReusableImageCard2: React.FC<ReusableImageCardProps> = ({
  imageUrl,
  route,
  cardHeight = 300,
  title,
  description,
  marginTop = 0,
  marginBottom = 0,
}) => {
  const router = useRouter();

  if (!imageUrl) {
    console.warn("ReusableImageCard: imageUrl prop is undefined or empty");
    return null;
  }

  return (
    <TouchableOpacity
      style={[
        styles.container,
        { height: cardHeight, marginTop, marginBottom },
      ]}
      onPress={() => router.push(route as any)}
      activeOpacity={0.9}
    >
      <OptimizedImage
        uri={imageUrl}
        style={styles.image}
        resizeMode="cover"
        showLoader={true}
      />
      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.8)"]}
        style={styles.gradient}
      >
        {title && <Text style={styles.title}>{title}</Text>}
        {description && <Text style={styles.description}>{description}</Text>}
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    overflow: "hidden",
    marginHorizontal: 16,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  gradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    gap: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
  },
  description: {
    fontSize: 12,
    color: "rgba(255,255,255,0.8)",
  },
});
