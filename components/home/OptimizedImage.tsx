import { Image } from "expo-image";
import React, { useState } from "react";
import { StyleSheet, View } from "react-native";

interface OptimizedImageProps {
  uri: string;
  style?: any;
  resizeMode?: "cover" | "contain" | "stretch" | "repeat" | "center";
  placeholderColor?: string;
}

export const OptimizedImage: React.FC<OptimizedImageProps> = ({
  uri,
  style,
  resizeMode = "cover",
  placeholderColor = "#333",
}) => {
  // ✅ MUST be called before any conditional returns
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [imageUri, setImageUri] = useState(uri);

  // Update imageUri when prop changes
  React.useEffect(() => {
    setImageUri(uri);
    setHasError(false);
    setIsLoading(true);
  }, [uri]);

  // Validate and get image URL
  const getValidImageUrl = () => {
    if (hasError) {
      return `https://via.placeholder.com/400x400/${placeholderColor.replace("#", "")}/ffffff?text=No+Image`;
    }

    if (!imageUri || imageUri.trim() === "") {
      return `https://via.placeholder.com/400x400/${placeholderColor.replace("#", "")}/ffffff?text=No+Image`;
    }

    // Handle local files
    if (imageUri.startsWith("file://")) {
      return imageUri;
    }

    // Handle remote URLs
    if (imageUri.startsWith("http://") || imageUri.startsWith("https://")) {
      return imageUri;
    }

    // Handle data URIs
    if (imageUri.startsWith("data:image")) {
      return imageUri;
    }

    // Default fallback
    return `https://via.placeholder.com/400x400/${placeholderColor.replace("#", "")}/ffffff?text=Invalid+URL`;
  };

  const validUri = getValidImageUrl();

  return (
    <View style={[styles.container, style]}>
      <Image
        source={{ uri: validUri }}
        style={styles.image}
        contentFit={resizeMode === "cover" ? "cover" : "contain"}
        cachePolicy="memory-disk"
        transition={200}
        onLoadStart={() => setIsLoading(true)}
        onLoadEnd={() => setIsLoading(false)}
        onError={(error) => {
          console.log(`❌ Failed to load image: ${imageUri}`, error);
          setHasError(true);
          setIsLoading(false);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: "hidden",
    position: "relative",
    backgroundColor: "#2a2a2a",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    zIndex: 1,
  },
});
