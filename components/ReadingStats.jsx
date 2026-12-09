import { StyleSheet, Text, View } from "react-native";
import { theme } from "../constants/theme";

const statDefinitions = [
  { key: "total", label: "In library" },
  { key: "reading", label: "Reading" },
  { key: "read", label: "Finished" },
];

export default function ReadingStats({ books }) {
  const counts = {
    total: books.length,
    reading: books.filter((book) => book.status === "reading").length,
    read: books.filter((book) => book.status === "read").length,
  };

  return (
    <View accessibilityLabel="Reading statistics" style={styles.container}>
      {statDefinitions.map((stat, index) => (
        <View
          key={stat.key}
          style={[
            styles.stat,
            index < statDefinitions.length - 1 && styles.divider,
          ]}
        >
          <Text style={styles.count}>{counts[stat.key]}</Text>
          <Text style={styles.label}>{stat.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    borderWidth: theme.borders.width,
    flexDirection: "row",
    marginBottom: theme.spacing.large,
    paddingVertical: 15,
  },
  stat: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  divider: {
    borderRightColor: theme.colors.border,
    borderRightWidth: theme.borders.width,
  },
  count: {
    color: theme.colors.text,
    fontFamily: theme.typography.serif,
    fontSize: 23,
  },
  label: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.caption,
    marginTop: 3,
  },
});
