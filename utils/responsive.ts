import { Dimensions, Platform, PixelRatio, StatusBar } from "react-native";

// Get device dimensions
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Base dimensions (using iPhone 14 as base - 390x844)
const BASE_WIDTH = 390;
const BASE_HEIGHT = 844;

// Scale functions
export const scaleWidth = (size: number) => (SCREEN_WIDTH / BASE_WIDTH) * size;
export const scaleHeight = (size: number) =>
  (SCREEN_HEIGHT / BASE_HEIGHT) * size;
export const scale = (size: number) =>
  Math.min(scaleWidth(size), scaleHeight(size));

// Font scaling with pixel ratio
export const scaleFont = (size: number) => {
  const newSize = scale(size);
  return Platform.OS === "ios"
    ? Math.round(PixelRatio.roundToNearestPixel(newSize))
    : Math.round(PixelRatio.roundToNearestPixel(newSize)) - 2;
};

// Check device type
export const isTablet = () => {
  const pixelDensity = PixelRatio.get();
  const adjustedWidth = SCREEN_WIDTH * pixelDensity;
  const adjustedHeight = SCREEN_HEIGHT * pixelDensity;
  return adjustedWidth >= 1000 || adjustedHeight >= 1000;
};

export const isPhone = () => !isTablet();

// Get device orientation
export const isLandscape = () => SCREEN_WIDTH > SCREEN_HEIGHT;
export const isPortrait = () => SCREEN_WIDTH < SCREEN_HEIGHT;

// Status bar height
export const getStatusBarHeight = () => {
  if (Platform.OS === "ios") {
    return isLandscape() ? 0 : 47;
  }
  return StatusBar.currentHeight || 0;
};

// Bottom navigation height
export const BOTTOM_NAV_HEIGHT = Platform.select({
  ios: 85,
  android: 65,
  default: 65,
});

// Responsive spacing
export const spacing = {
  xs: scale(4),
  sm: scale(8),
  md: scale(16),
  lg: scale(24),
  xl: scale(32),
  xxl: scale(40),
};

// Responsive font sizes
export const fontSize = {
  xs: scaleFont(12),
  sm: scaleFont(14),
  md: scaleFont(16),
  lg: scaleFont(18),
  xl: scaleFont(20),
  xxl: scaleFont(24),
  xxxl: scaleFont(32),
};

// Breakpoints for responsive design
export const breakpoints = {
  phone: 0,
  tablet: 768,
  desktop: 1024,
};

export const getDeviceType = () => {
  if (SCREEN_WIDTH >= breakpoints.desktop) return "desktop";
  if (SCREEN_WIDTH >= breakpoints.tablet) return "tablet";
  return "phone";
};
