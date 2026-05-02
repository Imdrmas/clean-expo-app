import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Animated,
  I18nManager,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Colors from "../constants/Colors";
import { useColorScheme } from "../hooks/use-color-scheme";
import { useResponsive } from "../hooks/useResponsive";

interface Song {
  id: string;
  title: string;
  artist: string;
  duration: number;
  coverArt?: string;
  album?: string;
  year?: number;
}

interface SongCardProps {
  song: Song;
  onPress: () => void;
  onMenuPress?: () => void;
  onLongPress?: () => void;
  isPlaying?: boolean;
  isSelected?: boolean;
  showAlbum?: boolean;
  showYear?: boolean;
  showDuration?: boolean;
  showArtist?: boolean;
  variant?: "compact" | "default" | "large" | "grid";
  selectable?: boolean;
}

export function SongCard({
  song,
  onPress,
  onMenuPress,
  onLongPress,
  isPlaying = false,
  isSelected = false,
  showAlbum = false,
  showYear = false,
  showDuration = true,
  showArtist = true,
  variant = "default",
  selectable = false,
}: SongCardProps) {
  const colorScheme = useColorScheme();
  const isRTL = I18nManager.isRTL;
  const { scaleFont, responsiveValue } = useResponsive();
  const [scale] = useState(new Animated.Value(1));

  // Responsive sizes
  const sizes = responsiveValue({
    phone: {
      compact: {
        coverSize: 40,
        titleSize: 14,
        artistSize: 12,
        detailSize: 12,
        iconSize: 18,
        padding: 8,
        gap: 8,
      },
      default: {
        coverSize: 50,
        titleSize: 16,
        artistSize: 14,
        detailSize: 12,
        iconSize: 20,
        padding: 12,
        gap: 12,
      },
      large: {
        coverSize: 60,
        titleSize: 18,
        artistSize: 16,
        detailSize: 14,
        iconSize: 24,
        padding: 16,
        gap: 16,
      },
      grid: {
        coverSize: 150,
        titleSize: 14,
        artistSize: 12,
        detailSize: 10,
        iconSize: 20,
        padding: 8,
        gap: 4,
      },
    },
    tablet: {
      compact: {
        coverSize: 50,
        titleSize: 16,
        artistSize: 14,
        detailSize: 12,
        iconSize: 20,
        padding: 10,
        gap: 12,
      },
      default: {
        coverSize: 70,
        titleSize: 18,
        artistSize: 16,
        detailSize: 14,
        iconSize: 24,
        padding: 16,
        gap: 16,
      },
      large: {
        coverSize: 90,
        titleSize: 22,
        artistSize: 18,
        detailSize: 16,
        iconSize: 28,
        padding: 20,
        gap: 20,
      },
      grid: {
        coverSize: 200,
        titleSize: 16,
        artistSize: 14,
        detailSize: 12,
        iconSize: 24,
        padding: 12,
        gap: 8,
      },
    },
  })[variant];

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.98,
      useNativeDriver: true,
      speed: 50,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
    }).start();
  };

  // Grid layout is different
  if (variant === "grid") {
    return (
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={({ pressed }) => [
          styles.gridContainer,
          {
            width: sizes.coverSize + scaleFont(sizes.padding * 2),
            opacity: pressed ? 0.7 : 1,
            transform: [{ scale }],
          },
        ]}
      >
        {song.coverArt ? (
          <Image
            source={{ uri: song.coverArt }}
            style={[
              styles.gridCover,
              {
                width: scaleFont(sizes.coverSize),
                height: scaleFont(sizes.coverSize),
                borderRadius: scaleFont(12),
              },
            ]}
          />
        ) : (
          <View
            style={[
              styles.gridCover,
              styles.placeholderCover,
              {
                width: scaleFont(sizes.coverSize),
                height: scaleFont(sizes.coverSize),
                borderRadius: scaleFont(12),
                backgroundColor: Colors.dark.cardBackground,
              },
            ]}
          >
            <Ionicons
              name="musical-note"
              size={scaleFont(sizes.iconSize * 2)}
              color={Colors.dark.icon}
            />
          </View>
        )}

        <Text
          style={[
            styles.gridTitle,
            {
              fontSize: scaleFont(sizes.titleSize),
              color: isPlaying ? Colors.dark.tint : Colors.dark.text,
              textAlign: "center",
            },
          ]}
          numberOfLines={1}
        >
          {song.title}
        </Text>

        {showArtist && (
          <Text
            style={[
              styles.gridArtist,
              {
                fontSize: scaleFont(sizes.artistSize),
                color: Colors.dark.icon,
                textAlign: "center",
              },
            ]}
            numberOfLines={1}
          >
            {song.artist}
          </Text>
        )}

        {isPlaying && (
          <View
            style={[
              styles.gridPlayingIndicator,
              { backgroundColor: Colors.dark.tint },
            ]}
          />
        )}
      </Pressable>
    );
  }

  // List layout
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={({ pressed }) => [
        styles.container,
        {
          flexDirection: isRTL ? "row-reverse" : "row",
          padding: scaleFont(sizes.padding),
          backgroundColor: isSelected
            ? Colors.dark.tint + "20"
            : isPlaying
              ? Colors.dark.tint + "10"
              : Colors.dark.background,
          borderBottomWidth: 1,
          borderBottomColor: Colors.dark.border,
          opacity: pressed ? 0.7 : 1,
          transform: [{ scale }],
        },
      ]}
      android_ripple={{ color: Colors.dark.tint + "20", borderless: false }}
    >
      {/* Selection indicator */}
      {selectable && (
        <View
          style={[
            styles.selectionIndicator,
            {
              width: scaleFont(24),
              height: scaleFont(24),
              borderRadius: scaleFont(12),
              borderWidth: 2,
              borderColor: isSelected ? Colors.dark.tint : Colors.dark.icon,
              backgroundColor: isSelected ? Colors.dark.tint : "transparent",
              marginRight: isRTL ? 0 : scaleFont(sizes.gap),
              marginLeft: isRTL ? scaleFont(sizes.gap) : 0,
            },
          ]}
        >
          {isSelected && (
            <Ionicons name="checkmark" size={scaleFont(16)} color="#fff" />
          )}
        </View>
      )}

      {/* Cover Art */}
      {song.coverArt ? (
        <Image
          source={{ uri: song.coverArt }}
          style={[
            styles.coverArt,
            {
              width: scaleFont(sizes.coverSize),
              height: scaleFont(sizes.coverSize),
              borderRadius: scaleFont(8),
              marginRight: isRTL ? 0 : scaleFont(sizes.gap),
              marginLeft: isRTL ? scaleFont(sizes.gap) : 0,
            },
          ]}
        />
      ) : (
        <View
          style={[
            styles.coverArt,
            styles.placeholderCover,
            {
              width: scaleFont(sizes.coverSize),
              height: scaleFont(sizes.coverSize),
              borderRadius: scaleFont(8),
              marginRight: isRTL ? 0 : scaleFont(sizes.gap),
              marginLeft: isRTL ? scaleFont(sizes.gap) : 0,
              backgroundColor: Colors.dark.cardBackground,
            },
          ]}
        >
          <Ionicons
            name="musical-note"
            size={scaleFont(sizes.iconSize)}
            color={Colors.dark.icon}
          />
        </View>
      )}

      {/* Song Info */}
      <View style={[styles.info, { flex: 1 }]}>
        <Text
          style={[
            styles.title,
            {
              fontSize: scaleFont(sizes.titleSize),
              color: isPlaying ? Colors.dark.tint : Colors.dark.text,
              textAlign: isRTL ? "right" : "left",
              writingDirection: isRTL ? "rtl" : "ltr",
            },
          ]}
          numberOfLines={1}
        >
          {song.title}
        </Text>

        <View
          style={[
            styles.detailsRow,
            {
              flexDirection: isRTL ? "row-reverse" : "row",
              gap: scaleFont(sizes.gap / 2),
            },
          ]}
        >
          {showArtist && (
            <Text
              style={[
                styles.artist,
                {
                  fontSize: scaleFont(sizes.artistSize),
                  color: Colors.dark.icon,
                  writingDirection: isRTL ? "rtl" : "ltr",
                },
              ]}
              numberOfLines={1}
            >
              {song.artist}
            </Text>
          )}

          {showAlbum && song.album && (
            <>
              <Text style={[styles.separator, { color: Colors.dark.icon }]}>
                •
              </Text>
              <Text
                style={[
                  styles.detail,
                  {
                    fontSize: scaleFont(sizes.detailSize),
                    color: Colors.dark.icon,
                  },
                ]}
                numberOfLines={1}
              >
                {song.album}
              </Text>
            </>
          )}

          {showYear && song.year && (
            <>
              <Text style={[styles.separator, { color: Colors.dark.icon }]}>
                •
              </Text>
              <Text
                style={[
                  styles.detail,
                  {
                    fontSize: scaleFont(sizes.detailSize),
                    color: Colors.dark.icon,
                  },
                ]}
              >
                {song.year}
              </Text>
            </>
          )}
        </View>
      </View>

      {/* Right Container */}
      <View
        style={[
          styles.rightContainer,
          {
            flexDirection: isRTL ? "row" : "row",
            gap: scaleFont(sizes.gap),
          },
        ]}
      >
        {showDuration && (
          <Text
            style={[
              styles.duration,
              {
                fontSize: scaleFont(sizes.detailSize),
                color: Colors.dark.icon,
              },
            ]}
          >
            {formatDuration(song.duration)}
          </Text>
        )}

        {onMenuPress && (
          <Pressable
            onPress={onMenuPress}
            style={({ pressed }) => [
              styles.menuButton,
              {
                opacity: pressed ? 0.5 : 1,
                transform: [{ scale: pressed ? 0.95 : 1 }],
              },
            ]}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons
              name={isRTL ? "ellipsis-horizontal" : "ellipsis-vertical"}
              size={scaleFont(sizes.iconSize)}
              color={Colors.dark.icon}
            />
          </Pressable>
        )}
      </View>

      {/* Playing Indicator */}
      {isPlaying && !isSelected && (
        <View
          style={[
            styles.playingIndicator,
            {
              backgroundColor: Colors.dark.tint,
              [isRTL ? "right" : "left"]: 0,
            },
          ]}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    overflow: "hidden",
  },
  gridContainer: {
    alignItems: "center",
    margin: 8,
  },
  coverArt: {
    // Dynamic styles
  },
  gridCover: {
    marginBottom: 8,
  },
  placeholderCover: {
    justifyContent: "center",
    alignItems: "center",
  },
  info: {
    // Dynamic
  },
  detailsRow: {
    alignItems: "center",
    flexWrap: "wrap",
  },
  title: {
    fontWeight: "500",
    marginBottom: 2,
    includeFontPadding: false,
  },
  artist: {
    fontWeight: "400",
    includeFontPadding: false,
  },
  detail: {
    fontWeight: "400",
    includeFontPadding: false,
  },
  separator: {
    fontSize: 12,
    marginHorizontal: 4,
  },
  gridTitle: {
    fontWeight: "500",
    marginTop: 4,
    includeFontPadding: false,
  },
  gridArtist: {
    fontWeight: "400",
    includeFontPadding: false,
  },
  rightContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  duration: {
    fontWeight: "400",
    includeFontPadding: false,
  },
  menuButton: {
    padding: 4,
    borderRadius: 20,
  },
  playingIndicator: {
    position: "absolute",
    top: 0,
    width: 3,
    height: "100%",
  },
  gridPlayingIndicator: {
    position: "absolute",
    top: 5,
    right: 5,
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  selectionIndicator: {
    justifyContent: "center",
    alignItems: "center",
  },
});
