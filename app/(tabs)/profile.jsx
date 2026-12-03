import { useState } from "react";
import {
  Keyboard,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from "react-native";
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

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={styles.container}>
        <Text style={styles.title}>Profile</Text>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>

        {logoutError ? (
          <Text style={styles.error}>Could not log out: {logoutError}</Text>
        ) : null}

        <AppButton
          title="Log out"
          onPress={handleLogout}
          loading={isLoggingOut}
        />
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  title: {
    color: theme.colors.text,
    fontSize: 30,
    fontWeight: "700",
    marginBottom: 24,
    textAlign: "center",
  },
  name: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: "600",
    textAlign: "center",
  },
  email: {
    color: theme.colors.textSecondary,
    fontSize: 16,
    marginBottom: 28,
    marginTop: 8,
    textAlign: "center",
  },
  error: {
    color: theme.colors.danger,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 16,
    textAlign: "center",
  },
});
