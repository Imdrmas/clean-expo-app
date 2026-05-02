import React from "react";
import { Image, ImageProps } from "react-native";
import { useResponsive } from "../../hooks/useResponsive";

interface ResponsiveImageProps extends ImageProps {
  phoneWidth?: number;
  phoneHeight?: number;
  tabletWidth?: number;
  tabletHeight?: number;
  desktopWidth?: number;
  desktopHeight?: number;
}

export const ResponsiveImage: React.FC<ResponsiveImageProps> = ({
  source,
  style,
  phoneWidth = 100,
  phoneHeight = 100,
  tabletWidth,
  tabletHeight,
  desktopWidth,
  desktopHeight,
  ...props
}) => {
  const { isTablet, isDesktop, scale } = useResponsive();

  const getDimensions = () => {
    if (isDesktop && desktopWidth && desktopHeight) {
      return {
        width: scale(desktopWidth),
        height: scale(desktopHeight),
      };
    }
    if (isTablet && tabletWidth && tabletHeight) {
      return {
        width: scale(tabletWidth),
        height: scale(tabletHeight),
      };
    }
    return {
      width: scale(phoneWidth),
      height: scale(phoneHeight),
    };
  };

  return <Image source={source} style={[getDimensions(), style]} {...props} />;
};
