import { useFonts as useCairoFonts } from "@expo-google-fonts/cairo/useFonts";
import { Cairo_200ExtraLight } from "@expo-google-fonts/cairo/200ExtraLight";
import { Cairo_300Light } from "@expo-google-fonts/cairo/300Light";
import { Cairo_400Regular } from "@expo-google-fonts/cairo/400Regular";
import { Cairo_500Medium } from "@expo-google-fonts/cairo/500Medium";
import { Cairo_600SemiBold } from "@expo-google-fonts/cairo/600SemiBold";
import { Cairo_700Bold } from "@expo-google-fonts/cairo/700Bold";
import { Cairo_800ExtraBold } from "@expo-google-fonts/cairo/800ExtraBold";
import { Cairo_900Black } from "@expo-google-fonts/cairo/900Black";
// Import other weights as needed

export const useFonts = () => {
  const [fontsLoaded] = useCairoFonts({
    Cairo_200ExtraLight,
    Cairo_300Light,
    Cairo_400Regular,
    Cairo_500Medium,
    Cairo_600SemiBold,
    Cairo_700Bold,
    Cairo_800ExtraBold,
    Cairo_900Black,
  });

  return fontsLoaded;
};
