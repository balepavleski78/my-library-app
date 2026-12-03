import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import AppButton from "../../components/AppButton";
import BookCard from "../../components/BookCard";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import LoadingView from "../../components/LoadingView";
import StatusChips from "../../components/StatusChips";
import { theme } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { listBooks, listReferenceItems } from "../../lib/api";

function joinBookNames(books, authors, genres) {
  const authorNames = new Map(authors.map((author) => [author.$id, author.name]));
  const genreNames = new Map(genres.map((genre) => [genre.$id, genre.name]));

  return books.map((book) => ({
    ...book,
    authorName: authorNames.get(book.authorId) || "Unknown author",
    genreName: genreNames.get(book.genreId) || "Unknown genre",
  }));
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

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Library</Text>
        <AppButton
          title="Add book"
          onPress={() => router.push("/book/new")}
        />
      </View>
      <StatusChips
        selectedValue={selectedFilter}
        onSelect={setSelectedFilter}
      />

      {isLoading ? (
        <LoadingView message="Loading your books..." />
      ) : loadError ? (
        <ErrorState message={loadError} onRetry={refreshLibrary} />
      ) : (
        <FlatList
          contentContainerStyle={
            visibleBooks.length === 0 ? styles.emptyList : styles.list
          }
          data={visibleBooks}
          keyExtractor={(book) => book.$id}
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
          ListEmptyComponent={
            <EmptyState
              message={
                books.length === 0
                  ? "Your library is empty. Add a book to get started."
                  : "No books match this filter."
              }
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    color: theme.colors.text,
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 16,
  },
  list: {
    paddingBottom: 24,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: "center",
    paddingBottom: 24,
  },
});
