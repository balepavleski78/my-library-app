import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { theme } from "../constants/theme";

export default function SearchBar({ value, onChangeText }) {
  return (
    <View style={styles.container}>
      <Ionicons
        color={theme.colors.textMuted}
        name="search-outline"
        size={20}
      />
      <TextInput
        accessibilityLabel="Search books by title, author, genre, or language"
        autoCapitalize="none"
        autoCorrect={false}
        onChangeText={onChangeText}
        placeholder="Search title, author, genre, language..."
        placeholderTextColor={theme.colors.textMuted}
        returnKeyType="search"
        style={styles.input}
        value={value}
      />
      {value.length > 0 ? (
        <Pressable
          accessibilityLabel="Clear search"
          accessibilityRole="button"
          onPress={() => onChangeText("")}
          style={({ pressed }) => [
            styles.clearButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            color={theme.colors.textSecondary}
            name="close-circle"
            size={20}
          />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    borderWidth: theme.borders.width,
    flexDirection: "row",
    minHeight: 52,
    paddingHorizontal: theme.spacing.medium,
  },
  input: {
    color: theme.colors.text,
    flex: 1,
    fontSize: theme.typography.body,
    marginLeft: theme.spacing.small,
    minHeight: 50,
    paddingVertical: theme.spacing.small,
  },
  clearButton: {
    alignItems: "center",
    height: 40,
    justifyContent: "center",
    marginLeft: theme.spacing.small,
    width: 40,
  },
  pressed: {
    opacity: 0.65,
  },
});
