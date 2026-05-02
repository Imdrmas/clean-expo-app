// components/CategoryFilter.tsx
import Colors from "@/src/constants/Colors";
import { useDrawer } from "@/src/context/DrawerContext";
import { useFocusEffect } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const musicCategories = [
  "ألبومات",
  "أغاني عشوائية",
  "الأكثر استماعاً",
  "الفنانين الشباب",
  "الجيل الثمانينيات",
  "الجيل الاول",
  "أغاني البنات",
  "اغانى الطمبور",
  "أغاني الحقيبة",
  "المدائح النبوية",
];

// Simple color palette
const colors = {
  text: "#DEDDD9", // dark text
  textSecondary: "#000000", // gray text
  background: "#1E1E1E", // dark background
  cardBackground: "#1DB954", // green
};

interface CategoryFilterProps {
  styles?: any;
  spacing?: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
  scaleFont?: (size: number) => number;
  isRTL?: boolean;
  onCategoryChange?: (category: string | null) => void;
  fixedBelowStatusBar?: boolean; // If true, adds top padding for status bar
  containerStyle?: any; // Optional style for container
}

const CategoryFilter: React.FC<CategoryFilterProps> = ({
  styles: customStyles = {},
  spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 40,
  },
  scaleFont = (size: number) => size,
  isRTL = false,
  onCategoryChange,
  fixedBelowStatusBar = false,
  containerStyle,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  // Always reset to 'All' (null) when component mounts or navigation changes
  useFocusEffect(
    React.useCallback(() => {
      setSelectedCategory(null);
      if (onCategoryChange) onCategoryChange(null);
    }, []),
  );
  const { openDrawer } = useDrawer();
  // Map categories to their routes
  const categoryRoutes: Record<string, string> = {
    ألبومات: "/all-albums",
    "أغاني عشوائية": "/random-songs",
    "الأكثر استماعاً": "/popular",
    "الفنانين الشباب": "/young-artists-albums",
    "الجيل الثمانينيات": "/eighties-generation-albums",
    "الجيل الاول": "/first-generation-albums",
    "أغاني البنات": "/girls-songs-albums",
    "اغانى الطمبور": "/tambour-albums",
    "أغاني الحقيبة": "/el-hagiba-albums",
    "المدائح النبوية": "/madih-albums",
  };

  const handleCategoryPress = (category: string | null) => {
    setSelectedCategory(category);
    if (onCategoryChange) {
      onCategoryChange(category);
    }
    if (category && categoryRoutes[category]) {
      router.push({ pathname: categoryRoutes[category] as any });
    }
  };

  const handleMenuPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    openDrawer();
  };

  return (
    <View
      style={[
        defaultStyles.filterOptions,
        customStyles.filterOptions,

        ...(typeof containerStyle !== "undefined" ? [containerStyle] : []),
        {
          paddingHorizontal: spacing.xs,
          backgroundColor: Colors.dark.background,
          overflow: "visible",
        },
      ]}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={true}
        contentContainerStyle={{
          flexDirection: isRTL ? "row-reverse" : "row",
          alignItems: "center",
        }}
        style={{ minHeight: 40, maxHeight: 50 }}
      >
        {/* users login */}
        <TouchableOpacity
          style={[
            defaultStyles.filterItem,
            customStyles.filterItem,
            {
              backgroundColor: "#3547D0",
              borderColor: "transparent",
            },
          ]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            handleMenuPress();
          }}
          activeOpacity={0.7}
        >
          <Text
            style={[
              defaultStyles.filterItemText,
              customStyles.filterItemText,
              {
                color: "#000000",
                fontSize: scaleFont(16),
              },
            ]}
          >
            I
          </Text>
        </TouchableOpacity>

        {/* All Button */}
        <TouchableOpacity
          style={[
            defaultStyles.filterItem,
            customStyles.filterItem,
            {
              backgroundColor: !selectedCategory
                ? colors.cardBackground
                : colors.background,
              borderColor: !selectedCategory
                ? colors.cardBackground
                : colors.background,
            },
          ]}
          onPress={() => handleCategoryPress(null)}
        >
          <Text
            style={[
              defaultStyles.filterItemText,
              customStyles.filterItemText,
              {
                color: !selectedCategory ? colors.textSecondary : colors.text,
                fontSize: scaleFont(12),
              },
            ]}
          >
            الكل
          </Text>
        </TouchableOpacity>

        {/* Category List */}
        {musicCategories.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              defaultStyles.filterItem,
              customStyles.filterItem,
              {
                backgroundColor:
                  selectedCategory === category
                    ? colors.cardBackground
                    : colors.background,
                borderColor:
                  selectedCategory === category
                    ? colors.cardBackground
                    : colors.background,
              },
            ]}
            onPress={() => handleCategoryPress(category)}
          >
            <Text
              style={[
                defaultStyles.filterItemText,
                customStyles.filterItemText,
                {
                  color:
                    selectedCategory === category
                      ? colors.textSecondary
                      : colors.text,
                  fontSize: scaleFont(12),
                },
              ]}
            >
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

// Default styles that don't depend on theme
const defaultStyles = StyleSheet.create({
  filterOptions: {},
  filterSectionTitle: {
    fontWeight: "900",
    marginBottom: 12,
  },
  filterItems: {
    gap: 2,
  },
  filterItem: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  filterItemText: {
    fontWeight: "600",
  },
  selectedInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  selectedText: {
    fontSize: 16,
  },
});

export default CategoryFilter;
