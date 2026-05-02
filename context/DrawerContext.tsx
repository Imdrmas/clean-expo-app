import { router } from "expo-router";
import React, { createContext, useContext, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  StyleSheet,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import CustomDrawer from "../components/CustomDrawer";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const DRAWER_WIDTH = SCREEN_WIDTH; // Full width drawer

// 🔥 push it extra خارج الشاشة
const CLOSED_POSITION = -DRAWER_WIDTH - 60;

interface DrawerContextType {
  isOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  navigateTo: (route: string) => void;
}

const DrawerContext = createContext<DrawerContextType | undefined>(undefined);

export const useDrawer = () => {
  const context = useContext(DrawerContext);
  if (!context) {
    throw new Error("useDrawer must be used within DrawerProvider");
  }
  return context;
};

export const DrawerProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  // ✅ START CLOSED
  const [isOpen, setIsOpen] = useState(false);

  const translateX = useRef(new Animated.Value(CLOSED_POSITION)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;

  const openDrawer = () => {
    if (isOpen) return;

    setIsOpen(true);

    Animated.parallel([
      Animated.spring(translateX, {
        toValue: 0,
        useNativeDriver: true,
      }),
      Animated.timing(overlayOpacity, {
        toValue: 0.5,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closeDrawer = () => {
    if (!isOpen) return;

    Animated.parallel([
      Animated.timing(translateX, {
        toValue: CLOSED_POSITION,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(overlayOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setIsOpen(false);
    });
  };

  const toggleDrawer = () => {
    isOpen ? closeDrawer() : openDrawer();
  };

  const navigateTo = (route: string) => {
    closeDrawer();
    setTimeout(() => {
      router.push(route as any);
    }, 300);
  };

  return (
    <DrawerContext.Provider
      value={{ isOpen, openDrawer, closeDrawer, toggleDrawer, navigateTo }}
    >
      <View style={{ flex: 1 }}>
        {children}

        {/* 🔥 Overlay */}
        <Animated.View
          style={[
            StyleSheet.absoluteFillObject,
            {
              backgroundColor: "#000",
              opacity: overlayOpacity,
              zIndex: 998,
              pointerEvents: isOpen ? "auto" : "none",
            },
          ]}
        >
          <TouchableWithoutFeedback onPress={closeDrawer}>
            <View style={{ flex: 1 }} />
          </TouchableWithoutFeedback>
        </Animated.View>

        {/* 🔥 Drawer */}
        <Animated.View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            bottom: 0,
            width: DRAWER_WIDTH,
            transform: [{ translateX }],
            zIndex: 999,
            elevation: 20,
            shadowColor: "#000",
            shadowOffset: { width: 2, height: 0 },
            shadowOpacity: 0.3,
            shadowRadius: 5,
          }}
        >
          <CustomDrawer />
        </Animated.View>
      </View>
    </DrawerContext.Provider>
  );
};
