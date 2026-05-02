import { Ionicons } from "@expo/vector-icons";
import { NavigationProp } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import React, { useRef, useState } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  TextStyle,
  ToastAndroid,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";

// Types
export interface Song {
  id: string;
  title: string;
  artist: string;
  url: string;
  artwork?: string;
  duration?: number;
  [key: string]: any;
}

export interface Colors {
  cardBackground: string;
  border: string;
  icon: string;
  textSecondary: string;
  notification: string;
  text: string;
  background?: string;
  primary?: string;
}

export interface Spacing {
  md: number;
  [key: string]: number;
}

export interface FloatingQuickActionsProps {
  songs: Song[];
  colors: Colors;
  spacing: Spacing;
  isRTL?: boolean;
  scaleFont: (size: number) => number;
  isCurrentSongInFilteredList?: boolean;
  isPlaying?: boolean;
  onShuffle?: (songs: Song[]) => void;
  onPlayAll?: (songs: Song[]) => void;
  navigation?: NavigationProp<any>;
  navigateToPlayer?: boolean;
  position?: "bottom-right" | "bottom-left" | "top-right" | "top-left";
  offsetX?: number;
  offsetY?: number;
  buttonSize?: number;
  animationDuration?: number;
  backgroundColor?: string;
}

const FloatingQuickActions: React.FC<FloatingQuickActionsProps> = ({
  songs,
  colors,
  spacing,
  isRTL = false,
  scaleFont,
  isCurrentSongInFilteredList = false,
  isPlaying = false,
  onShuffle,
  onPlayAll,
  navigation: propNavigation,
  navigateToPlayer = true,
  position = "bottom-right",
  offsetX = 20,
  offsetY = 20,
  buttonSize = 56,
  animationDuration = 300,
  backgroundColor,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const animation = useRef(new Animated.Value(0)).current;
  const rotateAnimation = useRef(new Animated.Value(0)).current;

  const handleShuffle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsOpen(false);
    ToastAndroid.show(
      "من فضلك انتظر قليل جاري تحميل الاغنية...",
      ToastAndroid.LONG,
    );
    const shuffledSongs = [...songs].sort(() => Math.random() - 0.5);

    if (onShuffle) {
      onShuffle(shuffledSongs);
    }
  };

  const handlePlayAll = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsOpen(false);
    ToastAndroid.show(
      "من فضلك انتظر قليل جاري تحميل الاغنية...",
      ToastAndroid.LONG,
    );
    if (onPlayAll) {
      onPlayAll(songs);
    }
  };

  const toggleMenu = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsOpen(!isOpen);

    Animated.parallel([
      Animated.timing(animation, {
        toValue: isOpen ? 0 : 1,
        duration: animationDuration,
        easing: Easing.bezier(0.4, 0.0, 0.2, 1),
        useNativeDriver: true,
      }),
      Animated.timing(rotateAnimation, {
        toValue: isOpen ? 0 : 1,
        duration: animationDuration,
        easing: Easing.bezier(0.4, 0.0, 0.2, 1),
        useNativeDriver: true,
      }),
    ]).start();
  };

  const getPositionStyles = (): ViewStyle => {
    const styles: ViewStyle = { position: "absolute" };

    switch (position) {
      case "bottom-right":
        styles.bottom = offsetY;
        styles.right = offsetX;
        break;
      case "bottom-left":
        styles.bottom = offsetY;
        styles.left = offsetX;
        break;
      case "top-right":
        styles.top = offsetY;
        styles.right = offsetX;
        break;
      case "top-left":
        styles.top = offsetY;
        styles.left = offsetX;
        break;
    }

    return styles;
  };

  const mainButtonColor =
    backgroundColor || colors.primary || colors.notification;

  const rotate = rotateAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "45deg"],
  });

  // Menu item animations
  const shuffleTranslateY = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, position.includes("bottom") ? -80 : 80],
  });

  const shuffleOpacity = animation.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0, 1],
  });

  const playAllTranslateY = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, position.includes("bottom") ? -140 : 140],
  });

  const playAllOpacity = animation.interpolate({
    inputRange: [0, 0.6, 1],
    outputRange: [0, 0, 1],
  });

  return (
    <View style={[styles.container, getPositionStyles()]}>
      {/* Shuffle Menu Item */}
      <Animated.View
        style={[
          styles.menuItem,
          {
            transform: [{ translateY: shuffleTranslateY }],
            opacity: shuffleOpacity,
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.menuButton,
            {
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              width: buttonSize - 12,
              height: buttonSize - 12,
              borderRadius: (buttonSize - 12) / 2,
            },
          ]}
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            handleShuffle();
          }}
          activeOpacity={0.8}
        >
          <Ionicons
            name="shuffle"
            size={scaleFont(22)}
            color={colors.icon || colors.textSecondary}
          />
        </TouchableOpacity>
        <Animated.Text
          style={[
            styles.menuLabel,
            {
              opacity: shuffleOpacity,
              color: colors.textSecondary,
              fontSize: scaleFont(12),
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
            },
          ]}
        >
          {isRTL ? "عشوائي" : "Shuffle"}
        </Animated.Text>
      </Animated.View>

      {/* Play All Menu Item */}
      <Animated.View
        style={[
          styles.menuItem,
          {
            transform: [{ translateY: playAllTranslateY }],
            opacity: playAllOpacity,
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.menuButton,
            {
              backgroundColor: colors.cardBackground,
              borderColor: colors.notification,
              width: buttonSize - 12,
              height: buttonSize - 12,
              borderRadius: (buttonSize - 12) / 2,
            },
          ]}
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            handlePlayAll();
          }}
          activeOpacity={0.7}
        >
          <Ionicons
            name={isCurrentSongInFilteredList && isPlaying ? "pause" : "play"}
            size={scaleFont(22)}
            color={colors.text}
          />
        </TouchableOpacity>
        <Animated.Text
          style={[
            styles.menuLabel,
            {
              opacity: playAllOpacity,
              color: colors.text,
              fontSize: scaleFont(12),
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
            },
          ]}
        >
          {isCurrentSongInFilteredList && isPlaying
            ? isRTL
              ? "إيقاف مؤقت"
              : "Pause"
            : isRTL
              ? "تشغيل الكل"
              : "Play All"}
        </Animated.Text>
      </Animated.View>

      {/* Main Floating Button */}
      <TouchableOpacity
        style={[
          styles.mainButton,
          {
            width: buttonSize,
            height: buttonSize,
            borderRadius: buttonSize / 2,
            backgroundColor: mainButtonColor,
            shadowColor: colors.text,
          },
        ]}
        onPress={async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          toggleMenu();
        }}
        activeOpacity={0.8}
      >
        <Animated.View style={{ transform: [{ rotate }] }}>
          <Ionicons
            name={isOpen ? "close" : "musical-notes"}
            size={scaleFont(28)}
            color="#FFFFFF"
          />
        </Animated.View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    zIndex: 1000,
    elevation: 5,
    alignItems: "center",
    marginBottom: 180,
  } as ViewStyle,
  mainButton: {
    justifyContent: "center",
    alignItems: "center",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  } as ViewStyle,
  menuItem: {
    position: "absolute",
    alignItems: "center",
    marginBottom: 8,
  } as ViewStyle,
  menuButton: {
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  } as ViewStyle,
  menuLabel: {
    marginTop: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 0.5,
    fontWeight: "500",
    textAlign: "center",
  } as TextStyle,
});

export default FloatingQuickActions;
