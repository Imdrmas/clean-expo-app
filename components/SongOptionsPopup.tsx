// src/components/SongOptionsPopup.tsx
import { MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Share,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  View,
} from "react-native";

import Colors from "../constants/Colors";
import { usePlaylists } from "../context/PlaylistContext";
import { admobService } from "../services/AdMobService";

interface SongOptionsPopupProps {
  visible: boolean;
  onClose: () => void;
  song: any;
  onDownload: () => void;
  onToggleFavorite: () => void;
  onAddToPlaylist?: (playlistId: string, song: any) => Promise<void>;
  isFavorite: boolean;
  isDownloaded: boolean;
  showAdForDownload?: boolean;
  onWatchAdForDownload?: () => Promise<boolean>;
}

const SongOptionsPopup: React.FC<SongOptionsPopupProps> = ({
  visible,
  onClose,
  song,
  onDownload,
  onToggleFavorite,
  onAddToPlaylist,
  isFavorite,
  isDownloaded,
  showAdForDownload = true,
  onWatchAdForDownload,
}) => {
  const [showPlaylists, setShowPlaylists] = useState(false);
  const [showAdLoading, setShowAdLoading] = useState(false);
  const [adWatched, setAdWatched] = useState(false);

  // Use the PlaylistContext
  const {
    playlists,
    loading: loadingPlaylists,
    addSongToPlaylist,
  } = usePlaylists();

  // Reset ad watched state when popup opens
  useEffect(() => {
    if (visible) {
      setAdWatched(false);
    }
  }, [visible]);

  const handleShareSong = async () => {
    try {
      const title = getSongTitle();
      const artist = getSongArtist();
      const appLink =
        "https://play.google.com/store/apps/details?id=com.sudantunes.imdrmas";
      const message = `استمع إلى "${title}" للفنان ${artist}\n\nحمل التطبيق من هنا:\n${appLink}`;
      await Share.share({ message });
    } catch (e) {
      console.error("Error sharing song:", e);
      ToastAndroid?.show("تعذر مشاركة الأغنية", ToastAndroid.SHORT);
    }
  };

  const handleWatchAdAndDownload = async () => {
    if (isDownloaded) {
      ToastAndroid?.show("الأغنية محملة بالفعل", ToastAndroid.SHORT);
      return;
    }

    if (adWatched) {
      handleDownload();
      return;
    }

    setShowAdLoading(true);
    try {
      let success = false;
      if (onWatchAdForDownload) {
        success = await onWatchAdForDownload();
      } else if (
        admobService &&
        typeof admobService.handleDownloadWithRewardedAd === "function"
      ) {
        success = await admobService.handleDownloadWithRewardedAd();
      }
      if (success) {
        setAdWatched(true);
        ToastAndroid?.show(
          "شكراً لمشاهدة الإعلان! يمكنك الآن تحميل الأغنية",
          ToastAndroid.LONG,
        );
        handleDownload();
      } else {
        ToastAndroid?.show(
          "فشل تحميل الإعلان، حاول مرة أخرى",
          ToastAndroid.SHORT,
        );
      }
    } catch (error) {
      console.error("Error showing ad:", error);
      ToastAndroid?.show("حدث خطأ في عرض الإعلان", ToastAndroid.SHORT);
    } finally {
      setShowAdLoading(false);
    }
  };

  const handleAddToPlaylist = async (playlist: any) => {
    if (!song) return;

    try {
      // Check if song already exists in playlist
      if (playlist.songs && playlist.songs.some((s: any) => s.id === song.id)) {
        ToastAndroid?.show(
          "الأغنية موجودة بالفعل في هذه القائمة",
          ToastAndroid.SHORT,
        );
        setShowPlaylists(false);
        onClose();
        return;
      }

      // Add song to playlist using context
      await addSongToPlaylist(playlist.id, song);

      ToastAndroid?.show(
        `تمت الإضافة إلى "${playlist.name}"`,
        ToastAndroid.SHORT,
      );

      // Call the optional callback if provided
      if (onAddToPlaylist) {
        await onAddToPlaylist(playlist.id, song);
      }
    } catch (error) {
      console.error("Error adding to playlist:", error);
      ToastAndroid?.show("حدث خطأ في إضافة الأغنية", ToastAndroid.SHORT);
    } finally {
      setShowPlaylists(false);
      onClose();
    }
  };

  const handleCreateNewPlaylist = () => {
    setShowPlaylists(false);
    onClose();
    // Navigate to create playlist screen
    router.push("/create-playlist");
  };

  // Safe getters for song properties with fallbacks
  const getSongTitle = () => {
    if (!song) return "غير معروف";
    return song?.title ?? song?.name ?? "غير معروف";
  };

  const getSongArtist = () => {
    if (!song) return "غير معروف";
    return song?.artist ?? song?.poet ?? "غير معروف";
  };

  const getSongAlbum = () => {
    if (!song) return "غير معروف";
    return song?.album ?? "غير معروف";
  };

  const handleDownload = () => {
    try {
      onDownload();
      onClose();
    } catch (error) {
      console.error("Download error in popup:", error);
      ToastAndroid?.show("تعذر تنزيل الأغنية", ToastAndroid.SHORT);
    }
  };

  const handleToggleFavorite = () => {
    try {
      onToggleFavorite();
      onClose();
    } catch (error) {
      console.error("Toggle favorite error in popup:", error);
      ToastAndroid?.show("حدث خطأ", ToastAndroid.SHORT);
    }
  };

  const renderPlaylistItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.playlistItem}
      onPress={() => handleAddToPlaylist(item)}
      activeOpacity={0.7}
    >
      <View
        style={[
          styles.playlistColor,
          {
            backgroundColor:
              item.backgroundType === "gradient" && item.gradientColors
                ? item.gradientColors[0]
                : item.backgroundColor || Colors.dark.tint,
          },
        ]}
      />
      <View style={styles.playlistInfo}>
        <Text style={styles.playlistTitle} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.playlistStats}>
          {item.songs?.length || 0}{" "}
          {(item.songs?.length || 0) === 1 ? "أغنية" : "أغاني"}
        </Text>
      </View>
      <MaterialIcons
        name="add-circle-outline"
        size={24}
        color={Colors.dark.tint}
      />
    </TouchableOpacity>
  );

  // Main popup content
  const renderMainContent = () => (
    <>
      {/* Header with song info */}
      <View style={styles.songInfoContainer}>
        <MaterialIcons name="music-note" size={40} color={Colors.dark.tint} />
        <View style={styles.songTextContainer}>
          <Text style={styles.songTitle} numberOfLines={1}>
            {getSongTitle()}
          </Text>
          <Text style={styles.songArtist} numberOfLines={1}>
            {getSongArtist()}
          </Text>
          <Text style={styles.songAlbum} numberOfLines={1}>
            {getSongAlbum()}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      {/* Share Option */}
      <TouchableOpacity style={styles.option} onPress={handleShareSong}>
        <MaterialIcons name="share" size={24} color={Colors.dark.text} />
        <Text style={styles.optionText}>مشاركة الأغنية</Text>
      </TouchableOpacity>

      {/* Download Option */}
      {showAdForDownload ? (
        adWatched ? (
          <TouchableOpacity
            style={styles.option}
            onPress={handleDownload}
            disabled={isDownloaded}
          >
            <MaterialIcons
              name={isDownloaded ? "check-circle" : "download"}
              size={24}
              color={isDownloaded ? Colors.dark.success : Colors.dark.text}
            />
            <Text
              style={[
                styles.optionText,
                {
                  color: isDownloaded ? Colors.dark.success : Colors.dark.text,
                },
              ]}
            >
              {isDownloaded ? "تم التنزيل" : "تحميل"}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.option}
            onPress={handleWatchAdAndDownload}
            disabled={isDownloaded || showAdLoading}
          >
            <MaterialIcons
              name={showAdLoading ? "hourglass-empty" : "ondemand-video"}
              size={24}
              color={
                showAdLoading ? Colors.dark.textSecondary : Colors.dark.text
              }
            />
            <Text
              style={[
                styles.optionText,
                {
                  color: showAdLoading
                    ? Colors.dark.textSecondary
                    : Colors.dark.text,
                },
              ]}
            >
              {showAdLoading
                ? "جاري تحميل الإعلان..."
                : "مشاهدة إعلان لتحميل الأغنية"}
            </Text>
          </TouchableOpacity>
        )
      ) : (
        <TouchableOpacity
          style={styles.option}
          onPress={handleDownload}
          disabled={isDownloaded}
        >
          <MaterialIcons
            name={isDownloaded ? "check-circle" : "download"}
            size={24}
            color={isDownloaded ? Colors.dark.success : Colors.dark.text}
          />
          <Text
            style={[
              styles.optionText,
              {
                color: isDownloaded ? Colors.dark.success : Colors.dark.text,
              },
            ]}
          >
            {isDownloaded ? "تم التنزيل" : "تحميل"}
          </Text>
        </TouchableOpacity>
      )}

      {/* Favorite Option */}
      <TouchableOpacity style={styles.option} onPress={handleToggleFavorite}>
        <MaterialIcons
          name={isFavorite ? "favorite" : "favorite-border"}
          size={24}
          color={isFavorite ? Colors.dark.error : Colors.dark.text}
        />
        <Text style={styles.optionText}>
          {isFavorite ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
        </Text>
      </TouchableOpacity>

      {/* Add to Playlist Option */}
      <TouchableOpacity
        style={styles.option}
        onPress={() => setShowPlaylists(true)}
      >
        <MaterialIcons name="playlist-add" size={24} color={Colors.dark.text} />
        <Text style={styles.optionText}>إضافة إلى قائمة التشغيل</Text>
      </TouchableOpacity>

      <View style={styles.divider} />

      {/* Cancel button */}
      <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
        <Text style={styles.cancelText}>إلغاء</Text>
      </TouchableOpacity>
    </>
  );

  // Playlist selector content
  const renderPlaylistContent = () => (
    <>
      {/* Header */}
      <View style={styles.playlistHeader}>
        <TouchableOpacity
          onPress={() => setShowPlaylists(false)}
          style={styles.backButton}
        >
          <MaterialIcons
            name="arrow-forward"
            size={24}
            color={Colors.dark.text}
          />
        </TouchableOpacity>
        <Text style={styles.playlistHeaderTitle}>اختر قائمة التشغيل</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.divider} />

      {/* Create New Playlist Button */}
      <TouchableOpacity
        style={styles.createPlaylistButton}
        onPress={handleCreateNewPlaylist}
      >
        <MaterialIcons name="add-circle" size={24} color={Colors.dark.tint} />
        <Text style={styles.createPlaylistText}>إنشاء قائمة جديدة</Text>
      </TouchableOpacity>

      {/* Playlists List */}
      {loadingPlaylists ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={Colors.dark.tint} />
          <Text style={styles.loadingText}>جاري تحميل القوائم...</Text>
        </View>
      ) : playlists.length === 0 ? (
        <View style={styles.emptyPlaylists}>
          <MaterialIcons
            name="queue-music"
            size={48}
            color={Colors.dark.textTertiary}
          />
          <Text style={styles.emptyPlaylistsText}>لا توجد قوائم تشغيل</Text>
          <Text style={styles.emptyPlaylistsSubtext}>
            أنشئ قائمة جديدة لإضافة الأغنية
          </Text>
        </View>
      ) : (
        <FlatList
          data={playlists}
          renderItem={renderPlaylistItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.playlistsList}
          showsVerticalScrollIndicator={false}
        />
      )}

      <View style={styles.divider} />

      {/* Cancel button */}
      <TouchableOpacity
        style={styles.cancelButton}
        onPress={() => setShowPlaylists(false)}
      >
        <Text style={styles.cancelText}>إلغاء</Text>
      </TouchableOpacity>
    </>
  );

  if (!song && visible) {
    console.log("SongOptionsPopup: song is null but popup is visible");
  }

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.modalContent}>
          {showPlaylists ? renderPlaylistContent() : renderMainContent()}
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: Colors.dark.cardBackground || "#1E1E2E",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 60,
    maxHeight: "80%",
  },
  songInfoContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
    paddingHorizontal: 10,
  },
  songTextContainer: {
    flex: 1,
    marginRight: 15,
  },
  songTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.dark.text,
    fontFamily: "Cairo_700Bold",
    textAlign: "right",
  },
  songArtist: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    fontFamily: "Cairo_500Medium",
    textAlign: "right",
    marginTop: 2,
  },
  songAlbum: {
    fontSize: 12,
    color: Colors.dark.placeholder,
    fontFamily: "Cairo_400Regular",
    textAlign: "right",
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.dark.border || "#333",
    marginVertical: 10,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  optionText: {
    fontSize: 16,
    color: Colors.dark.text,
    marginLeft: 15,
    fontFamily: "Cairo_500Medium",
    textAlign: "left",
    flex: 1,
  },
  cancelButton: {
    paddingVertical: 15,
    alignItems: "center",
    borderRadius: 8,
    backgroundColor: Colors.dark.highlight || "#2A2A3A",
    marginTop: 5,
  },
  cancelText: {
    fontSize: 16,
    color: Colors.dark.text,
    fontFamily: "Cairo_700Bold",
  },
  // Playlist selector styles
  playlistHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    paddingHorizontal: 10,
  },
  backButton: {
    padding: 8,
  },
  playlistHeaderTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.dark.text,
    fontFamily: "Cairo_700Bold",
  },
  placeholder: {
    width: 40,
  },
  createPlaylistButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 15,
    marginVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.dark.surfaceVariant,
    borderWidth: 1,
    borderColor: Colors.dark.tint,
    borderStyle: "dashed",
  },
  createPlaylistText: {
    fontSize: 16,
    color: Colors.dark.tint,
    fontFamily: "Cairo_600SemiBold",
  },
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 30,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: Colors.dark.textSecondary,
    fontFamily: "Cairo_400Regular",
  },
  emptyPlaylists: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  emptyPlaylistsText: {
    marginTop: 10,
    fontSize: 16,
    color: Colors.dark.text,
    fontFamily: "Cairo_600SemiBold",
  },
  emptyPlaylistsSubtext: {
    marginTop: 5,
    fontSize: 12,
    color: Colors.dark.textSecondary,
    fontFamily: "Cairo_400Regular",
    textAlign: "center",
  },
  playlistsList: {
    paddingBottom: 10,
  },
  playlistItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: Colors.dark.surface,
  },
  playlistColor: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  playlistInfo: {
    flex: 1,
  },
  playlistTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.dark.text,
    fontFamily: "Cairo_600SemiBold",
    marginBottom: 2,
    textAlign: "right",
  },
  playlistStats: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    fontFamily: "Cairo_400Regular",
    textAlign: "right",
  },
});

export default SongOptionsPopup;
