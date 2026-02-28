const tintColorLight = "#0a7ea4"; // bright ocean blue
const tintColorDark = "#fff"; // clean white for dark mode

export default {
  light: {
    text: "#11181C", // main text color
    background: "#fff", // primary background
    tint: tintColorLight, // primary accent color
    icon: "#687076", // neutral icon color
    tabIconDefault: "#687076", // default tab icon
    tabIconSelected: tintColorLight, // active tab icon
    placeholder: "#A0A4A8", // placeholder text in inputs
    border: "#E2E4E6", // light borders
    cardBackground: "#F9FAFB", // card backgrounds
    buttonBackground: tintColorLight,
    buttonText: "#fff",
    error: "#E63946", // error color
    success: "#2A9D8F", // success messages
    warning: "#F4A261", // warnings
    highlight: "#CAF0F8", // subtle highlights
    gradientStart: "#0a7ea4", // gradient for headers or buttons
    gradientEnd: "#3FB8AF",
  },
  dark: {
    text: "#ECEDEE", // main text in dark mode
    background: "#151718", // primary dark background
    tint: tintColorDark, // accent in dark mode
    icon: "#9BA1A6", // neutral icons in dark
    tabIconDefault: "#9BA1A6", // default tab icon
    tabIconSelected: tintColorDark, // active tab icon
    placeholder: "#6B6E70", // placeholder text
    border: "#2C2E2F", // borders in dark mode
    cardBackground: "#1E1F20", // dark card background
    buttonBackground: tintColorDark,
    buttonText: "#151718",
    error: "#EF476F", // error color in dark mode
    success: "#06D6A0", // success messages
    warning: "#FFD166", // warnings
    highlight: "#293241", // subtle dark highlights
    gradientStart: "#3A3B3C", // gradient start
    gradientEnd: "#9BA1A6", // gradient end
  },
};
