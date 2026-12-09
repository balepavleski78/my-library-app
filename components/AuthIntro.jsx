import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { theme } from "../constants/theme";

export default function AuthIntro({ title, subtitle }) {
  return (
    <View style={styles.container}>
      <View style={styles.mark}>
        <Ionicons color={theme.colors.surface} name="book" size={27} />
      </View>
      <Text style={styles.brand}>THE READING ROOM</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginBottom: theme.spacing.xlarge,
  },
  mark: {
    alignItems: "center",
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.medium,
    height: 58,
    justifyContent: "center",
    marginBottom: theme.spacing.medium,
    width: 58,
  },
  brand: {
    color: theme.colors.primary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.8,
    marginBottom: theme.spacing.medium,
  },
  title: {
    color: theme.colors.text,
    fontFamily: theme.typography.serif,
    fontSize: theme.typography.title,
    lineHeight: 38,
    textAlign: "center",
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.body,
    lineHeight: theme.typography.lineHeight,
    marginTop: theme.spacing.small,
    maxWidth: 280,
    textAlign: "center",
  },
});
