import { Ionicons } from "@expo/vector-icons";
import React from "react";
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

const PrivacyScreen = () => {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Ionicons
          name="shield-checkmark"
          size={50}
          color={Colors.dark.accent}
        />
        <Text style={styles.title}>سياسة الخصوصية</Text>
        <Text style={styles.date}>آخر تحديث: 15 يناير 2024</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>جمع المعلومات</Text>
        <Text style={styles.text}>
          نجمع معلومات مثل الاسم والبريد الإلكتروني وتفضيلات الاستماع لتحسين
          تجربتك.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>استخدام المعلومات</Text>
        <Text style={styles.text}>
          نستخدم معلوماتك لتخصيص المحتوى وتحسين الخدمة والتواصل معك بشأن
          التحديثات.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>حماية المعلومات</Text>
        <Text style={styles.text}>
          نستخدم إجراءات أمنية متقدمة لحماية بياناتك من الوصول غير المصرح به.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>مشاركة المعلومات</Text>
        <Text style={styles.text}>
          لا نبيع أو نشارك معلوماتك الشخصية مع أطراف ثالثة دون موافقتك.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>حقوقك</Text>
        <Text style={styles.text}>
          يمكنك طلب حذف بياناتك أو تصديرها في أي وقت من خلال الاتصال بنا.
        </Text>
      </View>

      <View style={styles.contactSection}>
        <Text style={styles.contactTitle}>الاتصال بنا</Text>
        <TouchableOpacity
          onPress={() => Linking.openURL("mailto:sudantunes5@gmail.com")}
        >
          <Text style={styles.contactEmail}>sudantunes5@gmail.com</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    marginBottom: spacing.lg + 20,
  },
  header: {
    alignItems: "center",
    padding: spacing.xl,
    backgroundColor: Colors.dark.surface,
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginTop: spacing.md,
  },
  date: {
    fontSize: fontSize.xs,
    color: Colors.dark.textSecondary,
    marginTop: spacing.xs,
  },
  section: {
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: spacing.sm,
  },
  text: {
    fontSize: fontSize.md,
    color: Colors.dark.textSecondary,
    lineHeight: 22,
  },
  contactSection: {
    padding: spacing.lg,
    alignItems: "center",
  },
  contactTitle: {
    fontSize: fontSize.md,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: spacing.sm,
  },
  contactEmail: {
    fontSize: fontSize.md,
    color: Colors.dark.accent,
  },
});

export default PrivacyScreen;
