import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { getBookStatusLabel } from "../constants/bookStatuses";
import { theme } from "../constants/theme";
import BookCover from "./BookCover";
import StarRating from "./StarRating";

export default function BookCard({ book, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${book.title}, by ${book.authorName}, ${getBookStatusLabel(book.status)}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <BookCover
        title={book.title}
        author={book.authorName}
        seed={book.$id}
      />
      <View style={styles.info}>
        <View style={styles.topLine}>
          <Text style={styles.status} numberOfLines={1}>
            {getBookStatusLabel(book.status)}
          </Text>
          {book.owned ? (
            <Ionicons
              accessibilityLabel="Owned"
              color={theme.colors.primary}
              name="bookmark"
              size={15}
            />
          ) : null}
        </View>
        <Text style={styles.title} numberOfLines={2}>
          {book.title}
        </Text>
        <Text style={styles.author} numberOfLines={1}>
          {book.authorName}
        </Text>
        <Text style={styles.genre} numberOfLines={1}>
          {book.genreName}
        </Text>
        {book.rating ? (
          <View style={styles.rating}>
            <StarRating rating={book.rating} size={13} disabled />
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    borderWidth: theme.borders.width,
    flex: 1,
    marginBottom: 18,
    marginHorizontal: 6,
    padding: 9,
    ...theme.shadows.card,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
  info: {
    paddingHorizontal: 4,
    paddingTop: 10,
  },
  topLine: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 18,
  },
  status: {
    color: theme.colors.primary,
    flexShrink: 1,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  title: {
    color: theme.colors.text,
    fontFamily: theme.typography.serif,
    fontSize: 16,
    lineHeight: 20,
    marginTop: 7,
    minHeight: 40,
  },
  author: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  genre: {
    color: theme.colors.textMuted,
    fontSize: 11,
    marginTop: 3,
  },
  rating: {
    alignItems: "flex-start",
    marginTop: 7,
  },
});
