import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppButton from "../../components/AppButton";
import { theme } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";

function getErrorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setIsLoggingOut(true);
    setLogoutError("");

    try {
      await logout();
    } catch (error) {
      setLogoutError(getErrorMessage(error));
    } finally {
      setIsLoggingOut(false);
    }
  }

  const initial = user?.name?.trim().charAt(0).toUpperCase() || "R";

  return (
    <SafeAreaView edges={["top"]} style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.eyebrow}>YOUR READING ROOM</Text>
        <Text style={styles.title}>A little about you</Text>
        <Text style={styles.subtitle}>
          Your reading life, kept in one place.
        </Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.initial}>{initial}</Text>
          </View>
          <Text style={styles.name}>{user?.name || "Reader"}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <View style={styles.memberBadge}>
            <Ionicons
              color={theme.colors.primary}
              name="leaf-outline"
              size={14}
            />
            <Text style={styles.memberText}>Your personal library</Text>
          </View>
        </View>

        <View style={styles.note}>
          <Ionicons
            color={theme.colors.terracotta}
            name="sparkles-outline"
            size={20}
          />
          <View style={styles.noteCopy}>
            <Text style={styles.noteTitle}>Every reader has a story</Text>
            <Text style={styles.noteText}>
              Keep track of what you love, what you are reading, and what comes
              next.
            </Text>
          </View>
        </View>

        {logoutError ? (
          <Text accessibilityRole="alert" style={styles.error}>
            Could not log out: {logoutError}
          </Text>
        ) : null}

        <AppButton
          title="Sign out"
          onPress={handleLogout}
          loading={isLoggingOut}
          variant="outline"
          icon="log-out-outline"
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  content: {
    padding: theme.spacing.medium,
    paddingBottom: theme.spacing.xlarge,
  },
  eyebrow: {
    color: theme.colors.primary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: theme.spacing.small,
  },
  title: {
    color: theme.colors.text,
    fontFamily: theme.typography.serif,
    fontSize: theme.typography.title,
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.body,
    lineHeight: theme.typography.lineHeight,
    marginTop: 6,
  },
  profileCard: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.large,
    borderWidth: theme.borders.width,
    marginTop: theme.spacing.large,
    padding: theme.spacing.large,
    ...theme.shadows.card,
  },
  avatar: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySurface,
    borderRadius: theme.radius.round,
    height: 78,
    justifyContent: "center",
    marginBottom: theme.spacing.medium,
    width: 78,
  },
  initial: {
    color: theme.colors.primaryDark,
    fontFamily: theme.typography.serif,
    fontSize: 35,
  },
  name: {
    color: theme.colors.text,
    fontFamily: theme.typography.serif,
    fontSize: theme.typography.heading,
    textAlign: "center",
  },
  email: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.body,
    marginTop: 5,
    textAlign: "center",
  },
  memberBadge: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySurface,
    borderRadius: theme.radius.round,
    flexDirection: "row",
    marginTop: theme.spacing.medium,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  memberText: {
    color: theme.colors.primaryDark,
    fontSize: theme.typography.caption,
    fontWeight: "600",
    marginLeft: 6,
  },
  note: {
    alignItems: "flex-start",
    backgroundColor: theme.colors.terracottaSurface,
    borderRadius: theme.radius.medium,
    flexDirection: "row",
    marginVertical: theme.spacing.large,
    padding: theme.spacing.medium,
  },
  noteCopy: {
    flex: 1,
    marginLeft: theme.spacing.small,
  },
  noteTitle: {
    color: theme.colors.text,
    fontFamily: theme.typography.serif,
    fontSize: theme.typography.subheading,
  },
  noteText: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.caption,
    lineHeight: 18,
    marginTop: 4,
  },
  error: {
    color: theme.colors.danger,
    fontSize: theme.typography.caption,
    lineHeight: 20,
    marginBottom: theme.spacing.medium,
  },
});
