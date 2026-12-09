import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { theme } from "../constants/theme";

export default function EmptyState({
  title = "A shelf waiting for a story",
  message,
  icon = "book-outline",
}) {
  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <Ionicons color={theme.colors.primary} name={icon} size={29} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: theme.spacing.large,
    paddingVertical: theme.spacing.xxlarge,
  },
  iconCircle: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySurface,
    borderRadius: theme.radius.round,
    height: 62,
    justifyContent: "center",
    marginBottom: theme.spacing.medium,
    width: 62,
  },
  title: {
    color: theme.colors.text,
    fontFamily: theme.typography.serif,
    fontSize: theme.typography.subheading,
    marginBottom: theme.spacing.small,
    textAlign: "center",
  },
  message: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.body,
    lineHeight: theme.typography.lineHeight,
    textAlign: "center",
  },
});
