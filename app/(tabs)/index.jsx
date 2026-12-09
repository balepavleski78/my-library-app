import { Ionicons } from "@expo/vector-icons";
import { useCallback, useMemo, useState } from "react";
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
import SearchBar from "../../components/SearchBar";
import SortSheet, { SORT_OPTIONS } from "../../components/SortSheet";
import StatusChips, { LIBRARY_FILTERS } from "../../components/StatusChips";
import { theme } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { listBooks, listReferenceItems } from "../../lib/api";
import { getVisibleBooks } from "../../lib/libraryUtils";

function joinBookNames(books, authors, genres, languages) {
  const authorNames = new Map(
    authors.map((author) => [author.$id, author.name]),
  );
  const genreNames = new Map(genres.map((genre) => [genre.$id, genre.name]));
  const languageNames = new Map(
    languages.map((language) => [language.$id, language.name]),
  );

  return books.map((book) => ({
    ...book,
    authorName: authorNames.get(book.authorId) || "Unknown author",
    genreName: genreNames.get(book.genreId) || "Unknown genre",
    languageName: languageNames.get(book.languageId) || "Unknown language",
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
  const [searchText, setSearchText] = useState("");
  const [sortValue, setSortValue] = useState("newest");
  const [sortSheetVisible, setSortSheetVisible] = useState(false);

  const loadLibrary = useCallback(async () => {
    const [bookRows, authors, genres, languages] = await Promise.all([
      listBooks(user?.$id),
      listReferenceItems("authors", user?.$id),
      listReferenceItems("genres", user?.$id),
      listReferenceItems("languages", user?.$id),
    ]);

    return joinBookNames(bookRows, authors, genres, languages);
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

  const normalizedSearch = searchText.trim().toLowerCase();
  const visibleBooks = useMemo(() => {
    return getVisibleBooks(books, {
      searchText,
      selectedFilter,
      sortValue,
    });
  }, [books, searchText, selectedFilter, sortValue]);

  const selectedSort = SORT_OPTIONS.find(
    (option) => option.value === sortValue,
  );
  const isAscending = [
    "oldest",
    "title_asc",
    "author_asc",
    "pages_asc",
    "rating_asc",
  ].includes(sortValue);
  const hasActiveControls =
    Boolean(normalizedSearch) ||
    selectedFilter !== "all" ||
    sortValue !== "newest";

  function resetControls() {
    setSearchText("");
    setSelectedFilter("all");
    setSortValue("newest");
  }

  function selectSort(value) {
    setSortValue(value);
    setSortSheetVisible(false);
  }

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

            <View style={styles.searchBar}>
              <SearchBar value={searchText} onChangeText={setSearchText} />
            </View>
            <ReadingStats books={books} />

            <View style={styles.collectionHeading}>
              <View>
                <Text style={styles.sectionTitle}>Your collection</Text>
                <Text style={styles.resultCount}>
                  {visibleBooks.length}{" "}
                  {visibleBooks.length === 1 ? "book" : "books"}
                </Text>
              </View>
              <Pressable
                accessibilityHint="Opens sort options"
                accessibilityLabel={`Sort books by ${selectedSort?.label || "Newest added"} in ${isAscending ? "ascending" : "descending"} order`}
                accessibilityRole="button"
                onPress={() => setSortSheetVisible(true)}
                style={({ pressed }) => [
                  styles.sortButton,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  color={theme.colors.primary}
                  name="swap-vertical"
                  size={17}
                />
                <Ionicons
                  color={theme.colors.primary}
                  name={isAscending ? "arrow-up" : "arrow-down"}
                  size={16}
                />
              </Pressable>
            </View>
            <StatusChips
              options={LIBRARY_FILTERS}
              selectedValue={selectedFilter}
              onSelect={setSelectedFilter}
            />
            {hasActiveControls ? (
              <Pressable
                accessibilityRole="button"
                onPress={resetControls}
                style={styles.resetButton}
              >
                <Ionicons
                  color={theme.colors.terracotta}
                  name="refresh-outline"
                  size={15}
                />
                <Text style={styles.resetText}>Reset search & filters</Text>
              </Pressable>
            ) : null}
            {loadError ? (
              <Text accessibilityRole="alert" style={styles.refreshError}>
                Could not refresh: {loadError}
              </Text>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          <View>
            <EmptyState
              icon={books.length === 0 ? "book-outline" : "search-outline"}
              title={
                books.length === 0
                  ? "A shelf waiting for a story"
                  : "No matching books"
              }
              message={
                books.length === 0
                  ? "Add your first book and start making this collection yours."
                  : normalizedSearch
                    ? `We couldn't find a book matching “${searchText.trim()}”. Try another search or reset your filters.`
                    : "Try a different filter to find something in your collection."
              }
            />
            {books.length > 0 && hasActiveControls ? (
              <Pressable
                accessibilityRole="button"
                onPress={resetControls}
                style={({ pressed }) => [
                  styles.emptyResetButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.emptyResetText}>
                  Clear search & filters
                </Text>
              </Pressable>
            ) : null}
          </View>
        }
      />
      <SortSheet
        visible={sortSheetVisible}
        selectedValue={sortValue}
        onSelect={selectSort}
        onClose={() => setSortSheetVisible(false)}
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
  searchBar: {
    marginBottom: theme.spacing.medium,
  },
  collectionHeading: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 13,
    marginTop: theme.spacing.large,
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
  sortButton: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.round,
    borderWidth: theme.borders.width,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 44,
    paddingHorizontal: 8,
    width: 54,
  },
  resetButton: {
    alignItems: "center",
    alignSelf: "flex-start",
    flexDirection: "row",
    marginBottom: theme.spacing.small,
    marginTop: -theme.spacing.small,
    minHeight: 38,
    paddingHorizontal: 2,
  },
  resetText: {
    color: theme.colors.terracotta,
    fontSize: theme.typography.caption,
    fontWeight: "600",
    marginLeft: 5,
  },
  emptyResetButton: {
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: theme.colors.primarySurface,
    borderRadius: theme.radius.round,
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: theme.spacing.large,
  },
  emptyResetText: {
    color: theme.colors.primaryDark,
    fontSize: theme.typography.caption,
    fontWeight: "600",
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
