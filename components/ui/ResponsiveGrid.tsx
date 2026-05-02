import React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";
import { useResponsive } from "../../hooks/useResponsive";

interface ResponsiveGridProps {
  children: React.ReactNode;
  columns?: {
    phone?: number;
    tablet?: number;
    desktop?: number;
  };
  gap?: number;
  style?: ViewStyle;
}

export const ResponsiveGrid: React.FC<ResponsiveGridProps> = ({
  children,
  columns = { phone: 1, tablet: 2, desktop: 3 },
  gap = 16,
  style,
}) => {
  const { isTablet, isDesktop } = useResponsive();

  const getColumnCount = () => {
    if (isDesktop && columns.desktop) return columns.desktop;
    if (isTablet && columns.tablet) return columns.tablet;
    return columns.phone || 1;
  };

  const columnCount = getColumnCount();
  const childArray = React.Children.toArray(children);

  return (
    <View style={[styles.container, { gap }, style]}>
      {Array.from({ length: Math.ceil(childArray.length / columnCount) }).map(
        (_, rowIndex) => (
          <View key={rowIndex} style={[styles.row, { gap }]}>
            {childArray
              .slice(rowIndex * columnCount, (rowIndex + 1) * columnCount)
              .map((child, colIndex) => (
                <View key={colIndex} style={{ flex: 1 }}>
                  {child}
                </View>
              ))}
          </View>
        ),
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  row: {
    flexDirection: "row",
    marginBottom: 16,
  },
});
