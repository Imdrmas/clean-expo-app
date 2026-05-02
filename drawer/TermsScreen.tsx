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

const TermsScreen = () => {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.header}>
        <Ionicons name="document-text" size={50} color={Colors.dark.accent} />
        <Text style={styles.title}>شروط الاستخدام</Text>
        <Text style={styles.date}>ساري من: 1 يناير 2026</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>1. قبول الشروط</Text>
        <Text style={styles.text}>
          باستخدامك للتطبيق، فإنك توافق على الالتزام بهذه الشروط والأحكام.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>2. استخدام الحساب</Text>
        <Text style={styles.text}>
          أنت مسؤول عن الحفاظ على سرية حسابك وجميع الأنشطة التي تتم من خلاله.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>3. المحتوى وحقوق الملكية</Text>
        <Text style={styles.text}>
          جميع المحتويات محمية بحقوق الملكية الفكرية. الاستخدام مسموح للأغراض
          الشخصية فقط.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>4. إخلاء المسؤولية</Text>
        <Text style={styles.text}>
          التطبيق متقدم كما هو دون ضمانات. لا نتحمل مسؤولية أي أضرار ناتجة عن
          استخدام التطبيق.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>5. الاتصال بنا</Text>
        <TouchableOpacity
          onPress={() => Linking.openURL("mailto:sudantunes5@gmail.com")}
        >
          <Text style={styles.email}>sudantunes5@gmail.com</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.dark.background,
  },
  contentContainer: {
    paddingBottom: spacing.lg + 50,
    minHeight: "100%",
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
  email: {
    fontSize: fontSize.md,
    color: Colors.dark.accent,
    marginTop: spacing.xs,
  },
});

export default TermsScreen;
