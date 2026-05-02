import { useEffect, useState } from "react";
import { Dimensions, I18nManager } from "react-native";
import {
  breakpoints,
  fontSize,
  getDeviceType,
  isLandscape,
  isPhone,
  isPortrait,
  isTablet,
  scale,
  scaleFont,
  spacing,
} from "../utils/responsive";

export const useResponsive = () => {
  const [dimensions, setDimensions] = useState({
    window: Dimensions.get("window"),
    screen: Dimensions.get("screen"),
  });

  useEffect(() => {
    const subscription = Dimensions.addEventListener(
      "change",
      ({ window, screen }) => {
        setDimensions({ window, screen });
      },
    );

    return () => subscription?.remove();
  }, []);

  const { width, height } = dimensions.window;

  return {
    // Dimensions
    width,
    height,
    screenWidth: width,
    screenHeight: height,

    // Device type
    isTablet: isTablet(),
    isPhone: isPhone(),
    deviceType: getDeviceType(),

    // Orientation
    isLandscape: isLandscape(),
    isPortrait: isPortrait(),
    isRTL: I18nManager.isRTL,

    // Breakpoints
    isSmallPhone: width < 375,
    isMediumPhone: width >= 375 && width < breakpoints.tablet,
    isTabletWidth: width >= breakpoints.tablet && width < breakpoints.desktop,
    isDesktop: width >= breakpoints.desktop,

    // Scaling functions
    scale: (size: number) => scale(size),
    scaleFont: (size: number) => scaleFont(size),

    // Spacing
    spacing,
    fontSize,

    // Dynamic styles
    getWidthPercent: (percent: number) => (width * percent) / 100,
    getHeightPercent: (percent: number) => (height * percent) / 100,

    // Responsive value (returns different values based on device type)
    responsiveValue: <T>({
      phone,
      tablet,
      desktop,
    }: {
      phone: T;
      tablet?: T;
      desktop?: T;
    }): T => {
      if (desktop && width >= breakpoints.desktop) return desktop;
      if (tablet && width >= breakpoints.tablet) return tablet;
      return phone;
    },
  };
};
