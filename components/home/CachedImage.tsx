// components/CachedImage.tsx
import { Ionicons } from "@expo/vector-icons";
import { Image as ExpoImage } from "expo-image";
import React from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import Colors from "../../constants/Colors";

interface CachedImageProps {
  uri: string;
  style: any;
  resizeMode?: "cover" | "contain" | "fill";
  cachePolicy?: "disk" | "memory" | "memory-disk";
}

export const CachedImage: React.FC<CachedImageProps> = ({
  uri,
  style,
  resizeMode = "cover",
  cachePolicy = "memory-disk",
}) => {
  const [isLoading, setIsLoading] = React.useState(true);
  const [hasError, setHasError] = React.useState(false);

  if (!uri || hasError) {
    return (
      <View style={[style, styles.placeholder]}>
        <Ionicons
          name="image-outline"
          size={30}
          color={Colors.dark.textTertiary}
        />
      </View>
    );
  }

  return (
    <View style={style}>
      <ExpoImage
        source={{ uri }}
        style={{ width: "100%", height: "100%" }}
        contentFit={resizeMode}
        cachePolicy={cachePolicy}
        transition={200}
        onLoadStart={() => setIsLoading(true)}
        onLoadEnd={() => setIsLoading(false)}
        onError={() => {
          setIsLoading(false);
          setHasError(true);
        }}
      />
      {isLoading && (
        <View style={[StyleSheet.absoluteFillObject, styles.loader]}>
          <ActivityIndicator size="small" color={Colors.dark.accent} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: Colors.dark.surfaceVariant,
    justifyContent: "center",
    alignItems: "center",
  },
  loader: {
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
});
