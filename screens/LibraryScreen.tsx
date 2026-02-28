import { SongCard } from "@/components/SongCard";
import React from "react";
import { FlatList, View } from "react-native";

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

export default function LibraryScreen() {
  const handleSongPress = (songId: string) => {
    console.log("Play song:", songId);
  };

  const handleMenuPress = (songId: string) => {
    console.log("Open menu for:", songId);
  };

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={songs}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <SongCard
            song={item}
            onPress={() => handleSongPress(item.id)}
            onMenuPress={() => handleMenuPress(item.id)}
            isPlaying={item.id === "1"} // highlight the currently playing song
          />
        )}
      />
    </View>
  );
}
