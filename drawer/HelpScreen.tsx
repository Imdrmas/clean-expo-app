import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
    Linking,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import Colors from "../constants/Colors";
import { fontSize, spacing } from "../utils/responsive";

const HelpScreen = () => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const faqs = [
    {
      id: "1",
      q: "كيف يمكنني إنشاء حساب جديد؟",
      a: "اضغط على زر 'تسجيل الدخول' ثم اختر 'إنشاء حساب جديد'.",
    },
    {
      id: "2",
      q: "كيف يمكنني تحميل الأغاني؟",
      a: "اضغط على زر التحميل بجانب الأغنية للاستماع دون اتصال.",
    },
    {
      id: "3",
      q: "كيف يمكنني إنشاء قائمة تشغيل؟",
      a: "اضغط على 'قوائم التشغيل' ثم 'إنشاء قائمة جديدة'.",
    },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="help-circle" size={60} color={Colors.dark.accent} />
        <Text style={styles.title}>مركز المساعدة</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>الأسئلة الشائعة</Text>
        {faqs.map((faq) => (
          <View key={faq.id} style={styles.faqItem}>
            <TouchableOpacity
              style={styles.faqQuestion}
              onPress={() =>
                setExpandedId(expandedId === faq.id ? null : faq.id)
              }
            >
              <Text style={styles.faqText}>{faq.q}</Text>
              <Ionicons
                name={expandedId === faq.id ? "chevron-up" : "chevron-down"}
                size={20}
                color={Colors.dark.textSecondary}
              />
            </TouchableOpacity>
            {expandedId === faq.id && (
              <Text style={styles.faqAnswer}>{faq.a}</Text>
            )}
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>تواصل معنا</Text>
        <TouchableOpacity
          style={styles.contactButton}
          onPress={() => Linking.openURL("mailto:sudantunes5@gmail.com")}
        >
          <Ionicons name="mail-outline" size={24} color={Colors.dark.accent} />
          <Text style={styles.contactText}>sudantunes5@gmail.com</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  header: {
    alignItems: "center",
    padding: spacing.xl,
    backgroundColor: Colors.dark.surface,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginTop: spacing.md,
  },
  section: {
    padding: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: spacing.md,
  },
  faqItem: {
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    marginBottom: spacing.sm,
    padding: spacing.md,
  },
  faqQuestion: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  faqText: {
    flex: 1,
    fontSize: fontSize.md,
    color: Colors.dark.text,
  },
  faqAnswer: {
    marginTop: spacing.md,
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
    lineHeight: 20,
  },
  contactButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.md,
  },
  contactText: {
    fontSize: fontSize.md,
    color: Colors.dark.text,
  },
});

export default HelpScreen;
