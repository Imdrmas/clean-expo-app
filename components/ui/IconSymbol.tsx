import { SymbolView, SymbolViewProps, SymbolWeight } from "expo-symbols";
import { StyleProp, ViewStyle, Platform, I18nManager } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export function IconSymbol({
  name,
  size = 24,
  color,
  style,
  weight = "regular",
  fallbackName,
  autoMirror = false, // 👈 new prop
}: {
  name: SymbolViewProps["name"];
  size?: number;
  color: string;
  style?: StyleProp<ViewStyle>;
  weight?: SymbolWeight;
  fallbackName?: keyof typeof Ionicons.glyphMap;
  autoMirror?: boolean;
}) {
  const isRTL = I18nManager.isRTL;

  const transformStyle =
    autoMirror && isRTL ? { transform: [{ scaleX: -1 }] } : undefined;

  // iOS → SF Symbols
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
          transformStyle,
          style,
        ]}
      />
    );
  }

  // Android/Web → Ionicons
  return (
    <Ionicons
      name={fallbackName || "help-outline"}
      size={size}
      color={color}
      style={transformStyle}
    />
  );
}
