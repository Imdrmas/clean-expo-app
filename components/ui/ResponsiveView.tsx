import React from "react";
import { View, ViewProps } from "react-native";
import { useResponsive } from "../../hooks/useResponsive";

interface ResponsiveViewProps extends ViewProps {
  phoneStyle?: ViewProps["style"];
  tabletStyle?: ViewProps["style"];
  desktopStyle?: ViewProps["style"];
}

export const ResponsiveView: React.FC<ResponsiveViewProps> = ({
  children,
  style,
  phoneStyle,
  tabletStyle,
  desktopStyle,
  ...props
}) => {
  const { isTablet, isDesktop } = useResponsive();

  const getResponsiveStyle = () => {
    if (isDesktop && desktopStyle) return desktopStyle;
    if (isTablet && tabletStyle) return tabletStyle;
    return phoneStyle;
  };

  return (
    <View style={[style, getResponsiveStyle()]} {...props}>
      {children}
    </View>
  );
};
