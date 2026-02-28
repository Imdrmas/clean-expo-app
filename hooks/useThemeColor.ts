import Colors from "@/constants/Colors";
import { useColorScheme } from "react-native";

type ThemeProps = {
  light?: string;
  dark?: string;
};

type ColorScheme = "light" | "dark";

export function useThemeColor(
  props: ThemeProps,
  colorName: keyof typeof Colors.light & keyof typeof Colors.dark,
) {
  // Get the current color scheme (light/dark), default to 'light' if null
  const theme = (useColorScheme() ?? "light") as ColorScheme;

  // Check if there's a custom color from props
  const colorFromProps = props[theme];

  // Return custom color if provided, otherwise return from Colors constant
  if (colorFromProps) {
    return colorFromProps;
  } else {
    return Colors[theme][colorName];
  }
}
