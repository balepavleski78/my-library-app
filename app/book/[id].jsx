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
import AppButton from "../../components/AppButton";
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
    return <LoadingView message="Loading book..." />;
  }

  if (loadError || !bookDetails) {
    return (
      <ErrorState
        message={loadError || "This book could not be found."}
        onRetry={retryLoading}
      />
    );
  }

  const { book, authorName, genreName, languageName } = bookDetails;

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      style={styles.container}
    >
      <Text style={styles.title}>{book.title}</Text>
      {book.rating ? (
        <StarRating rating={book.rating} size={24} disabled />
      ) : null}

      <View style={styles.statusBadge}>
        <Text style={styles.statusText}>{getBookStatusLabel(book.status)}</Text>
      </View>
      <Text style={styles.sectionTitle}>Change status</Text>
      <StatusChips
        options={BOOK_STATUSES}
        selectedValue={book.status}
        onSelect={changeStatus}
        disabled={isUpdatingStatus}
      />
      {isUpdatingStatus ? (
        <ActivityIndicator color={theme.colors.primary} style={styles.statusLoader} />
      ) : null}
      {statusError ? <Text style={styles.error}>{statusError}</Text> : null}

      <View style={styles.details}>
        <DetailRow label="Author" value={authorName} />
        <DetailRow label="Genre" value={genreName} />
        <DetailRow label="Language" value={languageName} />
        <DetailRow label="Owned" value={book.owned ? "Yes" : "No"} />
        {book.pages != null ? (
          <DetailRow label="Pages" value={String(book.pages)} />
        ) : null}
      </View>

      {book.review ? (
        <View style={styles.review}>
          <Text style={styles.reviewTitle}>Review</Text>
          <Text style={styles.reviewText}>{book.review}</Text>
        </View>
      ) : null}

      {book.status === "read" ? (
        <>
          <AppButton
            title={book.rating ? "Edit rating and review" : "Add rating and review"}
            onPress={() => setReviewModalVisible(true)}
          />
          <View style={styles.buttonSpacing} />
        </>
      ) : null}

      <AppButton
        title="Edit book"
        onPress={() => router.push(`/book/edit/${book.$id}`)}
      />
      <View style={styles.buttonSpacing} />
      <AppButton
        title={isDeleting ? "Deleting..." : "Delete book"}
        onPress={confirmDelete}
        loading={isDeleting}
      />
      <ReviewModal
        visible={reviewModalVisible}
        initialRating={book.rating}
        initialReview={book.review}
        onClose={() => setReviewModalVisible(false)}
        onSave={saveReview}
      />
    </ScrollView>
  );
}

function DetailRow({ label, value }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 36,
  },
  error: {
    color: theme.colors.danger,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 16,
    textAlign: "center",
  },
  title: {
    color: theme.colors.text,
    fontSize: 28,
    fontWeight: "700",
  },
  statusBadge: {
    alignSelf: "flex-start",
    backgroundColor: theme.colors.primarySurface,
    borderRadius: 16,
    marginTop: 18,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  statusText: {
    color: theme.colors.primary,
    fontSize: 13,
    fontWeight: "600",
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
    marginTop: 20,
  },
  statusLoader: {
    marginBottom: 12,
  },
  details: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 20,
    marginTop: 22,
    paddingHorizontal: 14,
  },
  detailRow: {
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 14,
  },
  detailLabel: {
    color: theme.colors.textSecondary,
    fontSize: 15,
  },
  detailValue: {
    color: theme.colors.text,
    flexShrink: 1,
    fontSize: 15,
    fontWeight: "600",
    marginLeft: 12,
    textAlign: "right",
  },
  review: {
    backgroundColor: theme.colors.surface,
    borderRadius: 10,
    marginBottom: 20,
    padding: 16,
  },
  reviewTitle: {
    color: theme.colors.text,
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 8,
  },
  reviewText: {
    color: theme.colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
  },
  buttonSpacing: {
    height: 12,
  },
});
