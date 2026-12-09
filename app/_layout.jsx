import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import ErrorState from "../components/ErrorState";
import LoadingView from "../components/LoadingView";
import { theme } from "../constants/theme";
import { AuthProvider, useAuth } from "../context/AuthContext";

function RootNavigator() {
  const {
    user,
    isLoading,
    initializationError,
    refreshUser,
  } = useAuth();

  if (isLoading) {
    return <LoadingView message="Checking your session..." />;
  }

  if (initializationError) {
    return (
      <ErrorState
        message={`Could not check your session. ${initializationError}`}
        onRetry={refreshUser}
      />
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Protected guard={!user}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={Boolean(user)}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="book" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar
        backgroundColor={theme.colors.background}
        style="dark"
      />
      <RootNavigator />
    </AuthProvider>
  );
}
