import React, { useState } from "react";
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  View,
} from "react-native";

import { admobService } from "@/src/services/AdMobService";

export default function SongsWithAdUnlock({ allSongs = [] }) {
  const [showSheet, setShowSheet] = useState(false);
  const [newSongs, setNewSongs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // 🎯 Unlock songs after rewarded ad
  const handleUnlockSongs = async () => {
    try {
      if (loading) return;

      setLoading(true);

      ToastAndroid.show(
        "شاهد الإعلان كاملاً لفتح الأغاني 🎵",
        ToastAndroid.SHORT,
      );

      const result = await admobService.showRewardedAd();

      console.log("Ad result:", result);

      if (result?.rewarded === true) {
        const shuffled = [...allSongs]
          .sort(() => Math.random() - 0.5)
          .slice(0, 10);

        setNewSongs(shuffled);
        setShowSheet(true);
      } else {
        ToastAndroid.show("❌ لم يتم إكمال الإعلان", ToastAndroid.SHORT);
      }
    } catch (error) {
      console.log("Ad error:", error);
      ToastAndroid.show("حدث خطأ في عرض الإعلان", ToastAndroid.SHORT);
    } finally {
      setLoading(false);
    }
  };
  return (
    <View style={styles.container}>
      {/* 🔓 Unlock Button */}
      <TouchableOpacity
        onPress={handleUnlockSongs}
        disabled={loading}
        style={styles.button}
      >
        <Text style={styles.buttonText}>
          {loading ? "⏳ جاري التحميل..." : "🎬 شاهد إعلان لفتح أغاني جديدة"}
        </Text>
      </TouchableOpacity>

      {/* 📱 Bottom Sheet */}
      <Modal
        visible={showSheet}
        animationType="slide"
        transparent
        onRequestClose={() => setShowSheet(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.sheet}>
            {/* Header */}
            <Text style={styles.title}>🎵 أغاني جديدة</Text>

            {/* Songs list */}
            <FlatList
              data={newSongs}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <View style={styles.songItem}>
                  <Text style={styles.songTitle}>{item.title}</Text>
                  <Text style={styles.songArtist}>{item.artist}</Text>
                </View>
              )}
            />

            {/* Close button */}
            <TouchableOpacity
              onPress={() => setShowSheet(false)}
              style={styles.closeButton}
            >
              <Text style={styles.closeText}>إغلاق</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  button: {
    padding: 15,
    backgroundColor: "#1DB954",
    borderRadius: 10,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },

  sheet: {
    height: "60%",
    backgroundColor: "#121212",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 15,
  },

  title: {
    color: "#fff",
    fontSize: 18,
    marginBottom: 10,
    fontWeight: "bold",
  },

  songItem: {
    padding: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: "#333",
  },

  songTitle: {
    color: "#fff",
    fontWeight: "bold",
  },

  songArtist: {
    color: "#aaa",
  },

  closeButton: {
    marginTop: 10,
    padding: 12,
    backgroundColor: "#333",
    borderRadius: 8,
  },

  closeText: {
    color: "#fff",
    textAlign: "center",
  },
});
