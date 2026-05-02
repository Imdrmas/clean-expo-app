import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Colors from "../constants/Colors";

export default function DescriptionView({
  description,
}: {
  description: string;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.container}>
      <Text style={styles.text} numberOfLines={expanded ? undefined : 4}>
        {description}
      </Text>

      <TouchableOpacity onPress={() => setExpanded(!expanded)}>
        <Text style={styles.readMore}>
          {expanded ? "عرض أقل" : "عرض المزيد"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 50, // Extra space for "Read More" button
  },

  text: {
    color: Colors.dark.text,
    fontSize: 15,
    lineHeight: 26, // 🔥 VERY IMPORTANT for Arabic
    writingDirection: "rtl", // 🔥 Fix Arabic rendering
  },

  readMore: {
    marginTop: 8,
    color: Colors.dark.tint,
    fontSize: 14,
    textAlign: "right",
    fontWeight: "600",
  },
});
