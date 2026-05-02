import React from "react";
import { Text, TextProps } from "react-native";
import { useResponsive } from "../../hooks/useResponsive";
import { fontSize as fontSizes } from "../../utils/responsive";

interface ResponsiveTextProps extends TextProps {
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "xxl" | "xxxl";
  phoneSize?: number;
  tabletSize?: number;
  desktopSize?: number;
}

export const ResponsiveText: React.FC<ResponsiveTextProps> = ({
  children,
  style,
  size = "md",
  phoneSize,
  tabletSize,
  desktopSize,
  ...props
}) => {
  const { scaleFont, responsiveValue } = useResponsive();

  const fontSize = responsiveValue({
    phone: phoneSize || fontSizes[size],
    tablet: tabletSize || scaleFont(phoneSize || fontSizes[size] + 2),
    desktop: desktopSize || scaleFont(phoneSize || fontSizes[size] + 4),
  });

  return (
    <Text style={[{ fontSize }, style]} {...props}>
      {children}
    </Text>
  );
};
