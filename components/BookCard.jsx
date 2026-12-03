import { Pressable, StyleSheet, Text, View } from "react-native";
import { getBookStatusLabel } from "../constants/bookStatuses";
import { theme } from "../constants/theme";
import StarRating from "./StarRating";

export default function BookCard({ book, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${book.title}, by ${book.authorName}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.heading}>
        <Text style={styles.title} numberOfLines={2}>
          {book.title}
        </Text>
        {book.rating ? (
          <StarRating rating={book.rating} size={16} disabled />
        ) : null}
      </View>
      <Text style={styles.author} numberOfLines={1}>
        {book.authorName}
      </Text>
      <Text style={styles.genre} numberOfLines={1}>
        {book.genreName}
      </Text>
      <View style={styles.badges}>
        <Text style={styles.status}>{getBookStatusLabel(book.status)}</Text>
        {book.owned ? <Text style={styles.owned}>Owned</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 12,
    padding: 16,
  },
  pressed: {
    opacity: 0.85,
  },
  heading: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  title: {
    color: theme.colors.text,
    flex: 1,
    fontSize: 18,
    fontWeight: "700",
    marginRight: 8,
  },
  author: {
    color: theme.colors.textSecondary,
    fontSize: 15,
    marginTop: 8,
  },
  genre: {
    color: theme.colors.textMuted,
    fontSize: 14,
    marginTop: 3,
  },
  badges: {
    alignItems: "center",
    flexDirection: "row",
    marginTop: 14,
  },
  status: {
    backgroundColor: theme.colors.primarySurface,
    borderRadius: 14,
    color: theme.colors.primary,
    fontSize: 12,
    fontWeight: "600",
    overflow: "hidden",
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  owned: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    marginLeft: 10,
  },
});
