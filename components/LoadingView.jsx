import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { theme } from "../constants/theme";

export default function LoadingView({ message = "Loading..." }) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: theme.colors.background,
    flex: 1,
    justifyContent: "center",
    padding: theme.spacing.large,
  },
  message: {
    color: theme.colors.textSecondary,
    fontSize: 15,
    marginTop: theme.spacing.small,
    textAlign: "center",
  },
});
