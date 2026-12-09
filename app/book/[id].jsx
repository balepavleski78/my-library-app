import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppButton from "../../components/AppButton";
import BookCover from "../../components/BookCover";
import ErrorState from "../../components/ErrorState";
import LoadingView from "../../components/LoadingView";
import ReviewModal from "../../components/ReviewModal";
import StarRating from "../../components/StarRating";
import StatusChips from "../../components/StatusChips";
import {
  BOOK_STATUSES,
  getBookStatusLabel,
} from "../../constants/bookStatuses";
import { theme } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import {
  deleteBook,
  getBookById,
  listReferenceItems,
  updateBookReview,
  updateBookStatus,
} from "../../lib/api";

function getErrorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

export default function BookDetailScreen() {
  const { id } = useLocalSearchParams();
  const bookId = Array.isArray(id) ? id[0] : id;
  const { user } = useAuth();
  const [bookDetails, setBookDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState("");
  const [reviewModalVisible, setReviewModalVisible] = useState(false);

  const loadBook = useCallback(async () => {
    if (!bookId) {
      throw new Error("Book ID is missing.");
    }

    const [book, authors, genres, languages] = await Promise.all([
      getBookById(bookId, user?.$id),
      listReferenceItems("authors", user?.$id),
      listReferenceItems("genres", user?.$id),
      listReferenceItems("languages", user?.$id),
    ]);

    return {
      book,
      authorName:
        authors.find((author) => author.$id === book.authorId)?.name ||
        "Unknown author",
      genreName:
        genres.find((genre) => genre.$id === book.genreId)?.name ||
        "Unknown genre",
      languageName:
        languages.find((language) => language.$id === book.languageId)?.name ||
        "Unknown language",
    };
  }, [bookId, user?.$id]);

  useEffect(() => {
    let isMounted = true;

    loadBook()
      .then((details) => {
        if (isMounted) {
          setBookDetails(details);
        }
      })
      .catch((error) => {
        if (isMounted) {
          setLoadError(getErrorMessage(error));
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
  }, [loadBook]);

  async function retryLoading() {
    setIsLoading(true);
    setLoadError("");

    try {
      setBookDetails(await loadBook());
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }

  async function removeBook() {
    setIsDeleting(true);

    try {
      await deleteBook(bookId, user?.$id);
      router.replace("/(tabs)");
    } catch (error) {
      Alert.alert("Could not delete book", getErrorMessage(error));
    } finally {
      setIsDeleting(false);
    }
  }

  async function saveReview(reviewData) {
    const updatedBook = await updateBookReview(
      bookId,
      reviewData,
      user?.$id,
    );
    setBookDetails((currentDetails) => ({
      ...currentDetails,
      book: { ...currentDetails.book, ...updatedBook },
    }));
    setReviewModalVisible(false);
  }

  async function changeStatus(status) {
    if (!bookDetails || status === bookDetails.book.status) {
      return;
    }

    setIsUpdatingStatus(true);
    setStatusError("");

    try {
      const updatedBook = await updateBookStatus(
        bookId,
        status,
        user?.$id,
      );
      setBookDetails((currentDetails) => ({
        ...currentDetails,
        book: { ...currentDetails.book, ...updatedBook },
      }));
    } catch (error) {
      setStatusError(getErrorMessage(error));
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  function confirmDelete() {
    Alert.alert(
      "Delete this book?",
      `This will permanently remove "${bookDetails.book.title}" from your library.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: removeBook,
        },
      ],
    );
  }

  if (isLoading) {
    return (
      <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
        <LoadingView message="Loading book..." />
      </SafeAreaView>
    );
  }

  if (loadError || !bookDetails) {
    return (
      <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
        <ErrorState
          message={loadError || "This book could not be found."}
          onRetry={retryLoading}
        />
      </SafeAreaView>
    );
  }

  const { book, authorName, genreName, languageName } = bookDetails;

  return (
    <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        style={styles.container}
      >
        <View style={styles.coverStage}>
          <BookCover
            title={book.title}
            author={authorName}
            seed={book.$id}
            variant="detail"
          />
        </View>

        <View style={styles.bookHeading}>
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>
              {getBookStatusLabel(book.status)}
            </Text>
          </View>
          <Text style={styles.title}>{book.title}</Text>
          <Text style={styles.author}>by {authorName}</Text>
          {book.rating ? (
            <View style={styles.rating}>
              <StarRating rating={book.rating} size={19} disabled />
              <Text style={styles.ratingLabel}>{book.rating}.0 rating</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reading status</Text>
          <StatusChips
            options={BOOK_STATUSES}
            selectedValue={book.status}
            onSelect={changeStatus}
            disabled={isUpdatingStatus}
          />
          {isUpdatingStatus ? (
            <ActivityIndicator
              color={theme.colors.primary}
              style={styles.statusLoader}
            />
          ) : null}
          {statusError ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {statusError}
            </Text>
          ) : null}
        </View>

        <View style={styles.details}>
          <DetailRow label="Genre" value={genreName} />
          <DetailRow label="Language" value={languageName} />
          <DetailRow label="Owned" value={book.owned ? "Yes" : "No"} />
          {book.pages != null ? (
            <DetailRow label="Pages" value={String(book.pages)} last />
          ) : (
            <DetailRow label="Pages" value="Not specified" last />
          )}
        </View>

        {book.status === "read" ? (
          <View style={styles.review}>
            <View style={styles.reviewHeader}>
              <Text style={styles.reviewTitle}>Your reflection</Text>
              <Ionicons
                color={theme.colors.terracotta}
                name="chatbox-ellipses-outline"
                size={20}
              />
            </View>
            {book.review ? (
              <Text style={styles.reviewText}>{book.review}</Text>
            ) : (
              <Text style={styles.reviewPlaceholder}>
                Keep a note of what this story meant to you.
              </Text>
            )}
            <AppButton
              title={
                book.rating ? "Edit your review" : "Leave a rating & review"
              }
              onPress={() => setReviewModalVisible(true)}
              variant="secondary"
              icon="create-outline"
            />
          </View>
        ) : null}

        <View style={styles.actions}>
          <AppButton
            title="Edit book details"
            onPress={() => router.push(`/book/edit/${book.$id}`)}
            variant="outline"
            icon="create-outline"
          />
          <AppButton
            title={isDeleting ? "Removing book..." : "Remove from library"}
            onPress={confirmDelete}
            loading={isDeleting}
            variant="danger"
            icon="trash-outline"
          />
        </View>
        <ReviewModal
          visible={reviewModalVisible}
          initialRating={book.rating}
          initialReview={book.review}
          onClose={() => setReviewModalVisible(false)}
          onSave={saveReview}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function DetailRow({ label, value, last = false }) {
  return (
    <View style={[styles.detailRow, last && styles.lastDetailRow]}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  container: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  content: {
    paddingHorizontal: theme.spacing.medium,
    paddingBottom: theme.spacing.xlarge,
  },
  error: {
    color: theme.colors.danger,
    fontSize: theme.typography.caption,
    lineHeight: 21,
    marginBottom: theme.spacing.small,
  },
  coverStage: {
    alignItems: "center",
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.large,
    marginHorizontal: -theme.spacing.medium,
    marginBottom: theme.spacing.large,
    paddingVertical: theme.spacing.large,
  },
  bookHeading: {
    alignItems: "center",
    marginBottom: theme.spacing.large,
  },
  title: {
    color: theme.colors.text,
    fontFamily: theme.typography.serif,
    fontSize: theme.typography.title,
    lineHeight: 37,
    marginTop: 12,
    textAlign: "center",
  },
  author: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.body,
    marginTop: 7,
  },
  rating: {
    alignItems: "center",
    flexDirection: "row",
    marginTop: 13,
  },
  ratingLabel: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.caption,
    marginLeft: 8,
  },
  statusBadge: {
    backgroundColor: theme.colors.primarySurface,
    borderRadius: theme.radius.round,
    paddingHorizontal: 13,
    paddingVertical: 6,
  },
  statusText: {
    color: theme.colors.primary,
    fontSize: theme.typography.caption,
    fontWeight: "700",
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  section: {
    marginBottom: theme.spacing.medium,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontFamily: theme.typography.serif,
    fontSize: theme.typography.subheading,
    marginBottom: 10,
  },
  statusLoader: {
    marginTop: theme.spacing.small,
  },
  details: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    borderWidth: theme.borders.width,
    marginBottom: theme.spacing.medium,
    paddingHorizontal: theme.spacing.medium,
  },
  detailRow: {
    borderBottomColor: theme.colors.border,
    borderBottomWidth: theme.borders.width,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 15,
  },
  lastDetailRow: {
    borderBottomWidth: 0,
  },
  detailLabel: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.body,
  },
  detailValue: {
    color: theme.colors.text,
    flexShrink: 1,
    fontSize: theme.typography.body,
    fontWeight: "600",
    marginLeft: theme.spacing.small,
    textAlign: "right",
  },
  review: {
    backgroundColor: theme.colors.terracottaSurface,
    borderRadius: theme.radius.medium,
    marginBottom: theme.spacing.medium,
    padding: theme.spacing.medium,
  },
  reviewHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: theme.spacing.small,
  },
  reviewTitle: {
    color: theme.colors.text,
    fontFamily: theme.typography.serif,
    fontSize: theme.typography.subheading,
  },
  reviewText: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.body,
    lineHeight: theme.typography.lineHeight,
    marginBottom: theme.spacing.medium,
  },
  reviewPlaceholder: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.body,
    lineHeight: theme.typography.lineHeight,
    marginBottom: theme.spacing.medium,
  },
  actions: {
    gap: theme.spacing.small,
    marginTop: theme.spacing.small,
  },
});
