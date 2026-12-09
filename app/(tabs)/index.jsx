import { Ionicons } from "@expo/vector-icons";
import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BookCard from "../../components/BookCard";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import LoadingView from "../../components/LoadingView";
import ReadingStats from "../../components/ReadingStats";
import StatusChips from "../../components/StatusChips";
import { theme } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { listBooks, listReferenceItems } from "../../lib/api";

function joinBookNames(books, authors, genres) {
  const authorNames = new Map(
    authors.map((author) => [author.$id, author.name]),
  );
  const genreNames = new Map(genres.map((genre) => [genre.$id, genre.name]));

  return books.map((book) => ({
    ...book,
    authorName: authorNames.get(book.authorId) || "Unknown author",
    genreName: genreNames.get(book.genreId) || "Unknown genre",
  }));
}

function getFirstName(name) {
  return name?.trim().split(/\s+/)[0] || "Reader";
}

export default function LibraryScreen() {
  const { user } = useAuth();
  const [books, setBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");

  const loadLibrary = useCallback(async () => {
    const [bookRows, authors, genres] = await Promise.all([
      listBooks(user?.$id),
      listReferenceItems("authors", user?.$id),
      listReferenceItems("genres", user?.$id),
    ]);

    return joinBookNames(bookRows, authors, genres);
  }, [user?.$id]);

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      loadLibrary()
        .then((rows) => {
          if (isMounted) {
            setLoadError("");
            setBooks(rows);
          }
        })
        .catch((error) => {
          if (isMounted) {
            setLoadError(
              error instanceof Error ? error.message : String(error),
            );
          }
        })
        .finally(() => {
          if (isMounted) {
            setIsLoading(false);
          }
        });

      return () => {
        isMounted = false;
      };
    }, [loadLibrary]),
  );

  async function refreshLibrary() {
    setIsRefreshing(true);
    setLoadError("");

    try {
      setBooks(await loadLibrary());
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : String(error));
    } finally {
      setIsRefreshing(false);
    }
  }

  const visibleBooks = books.filter((book) => {
    if (selectedFilter === "all") {
      return true;
    }

    if (selectedFilter === "owned") {
      return book.owned;
    }

    return book.status === selectedFilter;
  });

  if (isLoading) {
    return (
      <SafeAreaView edges={["top"]} style={styles.safeArea}>
        <LoadingView message="Gathering your books..." />
      </SafeAreaView>
    );
  }

  if (loadError && books.length === 0) {
    return (
      <SafeAreaView edges={["top"]} style={styles.safeArea}>
        <ErrorState message={loadError} onRetry={refreshLibrary} />
      </SafeAreaView>
    );
  }

  const firstName = getFirstName(user?.name);

  return (
    <SafeAreaView edges={["top"]} style={styles.safeArea}>
      <FlatList
        columnWrapperStyle={styles.bookRow}
        contentContainerStyle={styles.content}
        data={visibleBooks}
        keyExtractor={(book) => book.$id}
        numColumns={2}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refreshLibrary}
            tintColor={theme.colors.primary}
          />
        }
        renderItem={({ item }) => (
          <BookCard
            book={item}
            onPress={() => router.push(`/book/${item.$id}`)}
          />
        )}
        ListHeaderComponent={
          <View>
            <View style={styles.topBar}>
              <View style={styles.identity}>
                <View style={styles.brandIcon}>
                  <Ionicons
                    color={theme.colors.surface}
                    name="book"
                    size={17}
                  />
                </View>
                <Text style={styles.brandName}>THE READING ROOM</Text>
              </View>
              <Pressable
                accessibilityLabel="Add a book"
                accessibilityRole="button"
                onPress={() => router.push("/book/new")}
                style={({ pressed }) => [
                  styles.addButton,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  color={theme.colors.surface}
                  name="add"
                  size={23}
                />
              </Pressable>
            </View>
            <Text style={styles.greeting}>Good to see you,</Text>
            <Text style={styles.name}>{firstName}.</Text>
            <Text style={styles.subtitle}>
              Your next favorite is waiting.
            </Text>

            <ReadingStats books={books} />

            <View style={styles.collectionHeading}>
              <View>
                <Text style={styles.sectionTitle}>Your collection</Text>
                <Text style={styles.resultCount}>
                  {visibleBooks.length}{" "}
                  {visibleBooks.length === 1 ? "book" : "books"}
                </Text>
              </View>
            </View>
            <StatusChips
              selectedValue={selectedFilter}
              onSelect={setSelectedFilter}
            />
            {loadError ? (
              <Text accessibilityRole="alert" style={styles.refreshError}>
                Could not refresh: {loadError}
              </Text>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            title={
              books.length === 0
                ? "A shelf waiting for a story"
                : "Nothing on this shelf yet"
            }
            message={
              books.length === 0
                ? "Add your first book and start making this collection yours."
                : "Try another filter to find a book in your collection."
            }
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing.medium,
    paddingTop: theme.spacing.medium,
    paddingBottom: theme.spacing.large,
  },
  topBar: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 26,
  },
  identity: {
    alignItems: "center",
    flexDirection: "row",
  },
  brandIcon: {
    alignItems: "center",
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.small,
    height: 32,
    justifyContent: "center",
    marginRight: 9,
    width: 32,
  },
  brandName: {
    color: theme.colors.textSecondary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  addButton: {
    alignItems: "center",
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.round,
    height: 42,
    justifyContent: "center",
    width: 42,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },
  greeting: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.subheading,
  },
  name: {
    color: theme.colors.text,
    fontFamily: theme.typography.serif,
    fontSize: 35,
    lineHeight: 43,
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.body,
    marginBottom: 23,
    marginTop: 4,
  },
  collectionHeading: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 13,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontFamily: theme.typography.serif,
    fontSize: theme.typography.heading,
  },
  resultCount: {
    color: theme.colors.textMuted,
    fontSize: theme.typography.caption,
    marginTop: 3,
  },
  bookRow: {
    justifyContent: "space-between",
    marginHorizontal: -6,
  },
  refreshError: {
    color: theme.colors.danger,
    fontSize: theme.typography.caption,
    marginBottom: theme.spacing.small,
  },
});
