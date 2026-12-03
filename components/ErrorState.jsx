import { StyleSheet, Text, View } from "react-native";
import { theme } from "../constants/theme";
import AppButton from "./AppButton";

export default function ErrorState({
  message,
  onRetry,
  retryLabel = "Try again",
}) {
  return (
    <View style={styles.container}>
      <Text style={styles.message}>{message}</Text>
      {onRetry ? (
        <AppButton title={retryLabel} onPress={onRetry} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
    flex: 1,
    justifyContent: "center",
    padding: theme.spacing.large,
  },
  message: {
    color: theme.colors.danger,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: theme.spacing.medium,
    textAlign: "center",
  },
});
