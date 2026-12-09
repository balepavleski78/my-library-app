import { Stack } from "expo-router";
import { theme } from "../../constants/theme";

export default function BookLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.background },
        headerTintColor: theme.colors.primary,
        headerTitleStyle: {
          color: theme.colors.text,
          fontFamily: theme.typography.serif,
          fontSize: theme.typography.subheading,
        },
      }}
    >
      <Stack.Screen name="new" options={{ title: "Add book" }} />
      <Stack.Screen name="[id]" options={{ title: "Book details" }} />
      <Stack.Screen name="edit/[id]" options={{ title: "Edit book" }} />
    </Stack>
  );
}
