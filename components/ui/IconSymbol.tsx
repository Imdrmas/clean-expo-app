import { SymbolView, SymbolViewProps, SymbolWeight } from "expo-symbols";
import { StyleProp, ViewStyle, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export function IconSymbol({
  name,
  size = 24,
  color,
  style,
  weight = "regular",
  fallbackName,
}: {
  name: SymbolViewProps["name"];
  size?: number;
  color: string;
  style?: StyleProp<ViewStyle>;
  weight?: SymbolWeight;
  fallbackName?: keyof typeof Ionicons.glyphMap;
}) {
  // On iOS, use SF Symbols
  if (Platform.OS === "ios") {
    return (
      <SymbolView
        weight={weight}
        tintColor={color}
        resizeMode="scaleAspectFit"
        name={name}
        style={[
          {
            width: size,
            height: size,
          },
          style,
        ]}
      />
    );
  }

  // On Android/Web, use Ionicons as fallback
  return (
    <Ionicons name={fallbackName || "help-outline"} size={size} color={color} />
  );
}
