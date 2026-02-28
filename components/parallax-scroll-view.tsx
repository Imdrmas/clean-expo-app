import React from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { ThemedView } from "./ThemedView";
import { Header } from "./Header";
import { Button } from "./Button";
import { EmptyState } from "./EmptyState";
import { LoadingSpinner } from "./LoadingSpinner";
import { SongCard } from "./SongCard"; // ✅ Import SongCard
import { ThemedText } from "./ThemedText";

type Props = {
  headerImage: React.ReactNode;
  headerBackgroundColor?: { light: string; dark: string };
};

export default function ParallaxScrollView({
  headerImage,
  headerBackgroundColor = { light: "#D0D0D0", dark: "#353636" },
}: Props) {
  const { height } = useWindowDimensions();
  const headerHeight = height * 0.3;

  const songs = [
    {
      id: "1",
      title: "Blinding Lights",
      artist: "The Weeknd",
      duration: 200,
      coverArt: "https://link-to-cover-art.jpg",
    },
    {
      id: "2",
      title: "Levitating",
      artist: "Dua Lipa",
      duration: 220,
    },
  ];

  return (
    <ThemedView style={styles.container}>
      <ScrollView>
        <Header
          title="My Playlist"
          showBack={true}
          onBack={() => console.log("Back pressed")}
          rightIcon="settings-outline"
          onRightPress={() => console.log("Settings pressed")}
        />

        <View
          style={[
            styles.header,
            {
              height: headerHeight,
              backgroundColor: headerBackgroundColor.light,
            },
          ]}
        >
          {headerImage}
        </View>

        <ThemedView style={styles.content}>
          {/* Example: list of songs */}
          {songs.length > 0 ? (
            songs.map((song) => (
              <SongCard
                key={song.id}
                song={song}
                onPress={() => console.log("Play", song.title)}
                onMenuPress={() => console.log("Menu", song.title)}
                isPlaying={song.id === "1"} // first song is playing
                theme="light"
              />
            ))
          ) : (
            <EmptyState
              title="No Songs Found"
              message="Your library is empty. Add some music to get started!"
            />
          )}

          <Button
            title="Add Song"
            onPress={() => console.log("Add song pressed")}
          />

          {/* Inline spinner */}
          <LoadingSpinner size="small" />

          {/* Full-screen spinner */}
          <LoadingSpinner fullScreen />

          <ThemedText type="title">My Playlist</ThemedText>
          <ThemedText type="subtitle">Top Hits 2026</ThemedText>
          <ThemedText type="defaultSemiBold">Artist Name</ThemedText>
          <ThemedText type="link" onPress={() => console.log("Link pressed")}>
            See More
          </ThemedText>
          <ThemedText type="caption">2 min ago</ThemedText>
        </ThemedView>

        <ThemedView style={{ padding: 16 }}>
          <ThemedText type="title">My Playlist</ThemedText>
        </ThemedView>

        <ThemedView
          lightColor="#F5F7FA"
          darkColor="#1C1C1E"
          style={{ padding: 20 }}
        >
          <ThemedText>Custom background</ThemedText>
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    overflow: "hidden",
  },
  content: {
    flex: 1,
    padding: 16,
    gap: 16,
    overflow: "hidden",
  },
});
