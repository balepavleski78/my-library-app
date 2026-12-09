import { Formik } from "formik";
import { useCallback, useEffect, useState } from "react";
import { router } from "expo-router";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Yup from "yup";
import { BOOK_STATUSES } from "../constants/bookStatuses";
import { theme } from "../constants/theme";
import AppButton from "./AppButton";
import ErrorState from "./ErrorState";
import FormInput from "./FormInput";
import FormSelect from "./FormSelect";
import LoadingView from "./LoadingView";
import { useAuth } from "../context/AuthContext";
import {
  createBook,
  getBookById,
  listReferenceItems,
  updateBook,
} from "../lib/api";

const emptyBook = {
  title: "",
  authorId: "",
  genreId: "",
  languageId: "",
  status: "want_to_read",
  owned: false,
  pages: "",
};

const bookSchema = Yup.object({
  title: Yup.string().trim().required("Title is required."),
  authorId: Yup.string().required("Choose an author."),
  genreId: Yup.string().required("Choose a genre."),
  languageId: Yup.string().required("Choose a language."),
  status: Yup.string()
    .oneOf(BOOK_STATUSES.map((status) => status.value))
    .required("Choose a status."),
  owned: Yup.boolean().required(),
  pages: Yup.number()
    .transform((value, originalValue) =>
      originalValue === "" ? null : value,
    )
    .nullable()
    .notRequired()
    .typeError("Pages must be a number.")
    .integer("Pages must be a whole number.")
    .positive("Pages must be greater than zero."),
});

function getErrorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

function makeOptions(rows) {
  return rows.map((row) => ({ value: row.$id, label: row.name }));
}

export default function BookForm({ bookId }) {
  const { user } = useAuth();
  const [authors, setAuthors] = useState([]);
  const [genres, setGenres] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [initialValues, setInitialValues] = useState(emptyBook);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const loadFormData = useCallback(async () => {
    const [authorRows, genreRows, languageRows, book] = await Promise.all([
      listReferenceItems("authors", user?.$id),
      listReferenceItems("genres", user?.$id),
      listReferenceItems("languages", user?.$id),
      bookId ? getBookById(bookId, user?.$id) : Promise.resolve(null),
    ]);

    return { authorRows, genreRows, languageRows, book };
  }, [bookId, user?.$id]);

  const applyFormData = useCallback(
    ({ authorRows, genreRows, languageRows, book }) => {
      setAuthors(makeOptions(authorRows));
      setGenres(makeOptions(genreRows));
      setLanguages(makeOptions(languageRows));

      if (book) {
        setInitialValues({
          title: book.title,
          authorId: book.authorId,
          genreId: book.genreId,
          languageId: book.languageId,
          status: book.status,
          owned: Boolean(book.owned),
          pages: book.pages == null ? "" : String(book.pages),
        });
      } else {
        setInitialValues(emptyBook);
      }
    },
    [],
  );

  useEffect(() => {
    let isMounted = true;

    loadFormData()
      .then((data) => {
        if (isMounted) {
          applyFormData(data);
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
  }, [applyFormData, loadFormData]);

  async function retryLoading() {
    setIsLoading(true);
    setLoadError("");

    try {
      applyFormData(await loadFormData());
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading) {
    return (
      <SafeAreaView edges={["bottom"]} style={styles.container}>
        <LoadingView message="Loading book details..." />
      </SafeAreaView>
    );
  }

  if (loadError) {
    return (
      <SafeAreaView edges={["bottom"]} style={styles.container}>
        <ErrorState message={loadError} onRetry={retryLoading} />
      </SafeAreaView>
    );
  }

  const hasReferences = authors.length > 0 && genres.length > 0 && languages.length > 0;

  return (
    <SafeAreaView edges={["bottom"]} style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboard}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
          <Text style={styles.eyebrow}>YOUR READING ROOM</Text>
          <Text style={styles.title}>
            {bookId ? "Refine your\ncollection" : "Add a new\nstory"}
          </Text>
          <Text style={styles.subtitle}>
            Keep the details that make this book yours.
          </Text>

          {!hasReferences ? (
            <View style={styles.referenceNotice}>
              <Text style={styles.stateText}>
                Add at least one author, genre, and language before saving a book.
              </Text>
              <AppButton
                title="Manage reference lists"
                onPress={() => router.push("/(tabs)/manage")}
              />
            </View>
          ) : null}

          <Formik
            enableReinitialize
            initialValues={initialValues}
            validationSchema={bookSchema}
            validateOnMount
            onSubmit={async (values, { setStatus }) => {
              setStatus("");
              const book = {
                ...values,
                pages: values.pages === "" ? null : Number(values.pages),
              };

              try {
                if (bookId) {
                  await updateBook(bookId, book, user?.$id);
                  router.replace(`/book/${bookId}`);
                } else {
                  const newBook = await createBook(book, user?.$id);
                  router.replace(`/book/${newBook.$id}`);
                }
              } catch (error) {
                setStatus(getErrorMessage(error));
              }
            }}
          >
            {({
              values,
              errors,
              touched,
              status,
              handleChange,
              handleBlur,
              handleSubmit,
              setFieldValue,
              setFieldTouched,
              isSubmitting,
              isValid,
            }) => (
              <>
                <Text style={styles.groupTitle}>The book</Text>
                <FormInput
                  label="Title"
                  value={values.title}
                  onChangeText={handleChange("title")}
                  onBlur={handleBlur("title")}
                  error={errors.title}
                  touched={touched.title}
                  icon="book-outline"
                  autoCapitalize="sentences"
                  placeholder="Book title"
                />
                <Text style={styles.groupTitle}>About this edition</Text>
                <View style={styles.referenceGroup}>
                <FormSelect
                  label="Author"
                  value={values.authorId}
                  options={authors}
                  placeholder="Choose an author"
                  onChange={(value) => setFieldValue("authorId", value)}
                  onBlur={() => setFieldTouched("authorId", true)}
                  error={errors.authorId}
                  touched={touched.authorId}
                />
                <FormSelect
                  label="Genre"
                  value={values.genreId}
                  options={genres}
                  placeholder="Choose a genre"
                  onChange={(value) => setFieldValue("genreId", value)}
                  onBlur={() => setFieldTouched("genreId", true)}
                  error={errors.genreId}
                  touched={touched.genreId}
                />
                <FormSelect
                  label="Language"
                  value={values.languageId}
                  options={languages}
                  placeholder="Choose a language"
                  onChange={(value) => setFieldValue("languageId", value)}
                  onBlur={() => setFieldTouched("languageId", true)}
                  error={errors.languageId}
                  touched={touched.languageId}
                />
                </View>
                <Text style={styles.groupTitle}>Your reading plan</Text>
                <View style={styles.planGroup}>
                <FormSelect
                  label="Reading status"
                  value={values.status}
                  options={BOOK_STATUSES}
                  placeholder="Choose a status"
                  onChange={(value) => setFieldValue("status", value)}
                  onBlur={() => setFieldTouched("status", true)}
                  error={errors.status}
                  touched={touched.status}
                />
                <View style={styles.ownedRow}>
                  <View style={styles.ownedCopy}>
                    <Text style={styles.ownedLabel}>In my collection</Text>
                    <Text style={styles.ownedHelp}>I own a copy of this book</Text>
                  </View>
                  <Switch
                    accessibilityLabel="I own this book"
                    onValueChange={(value) => setFieldValue("owned", value)}
                    thumbColor={values.owned ? theme.colors.primary : theme.colors.background}
                    trackColor={{ false: theme.colors.neutral, true: theme.colors.switchTrackActive }}
                    value={values.owned}
                  />
                </View>
                <FormInput
                  label="Pages (optional)"
                  value={values.pages}
                  onChangeText={handleChange("pages")}
                  onBlur={handleBlur("pages")}
                  error={errors.pages}
                  touched={touched.pages}
                  icon="reader-outline"
                  keyboardType="number-pad"
                  placeholder="Number of pages"
                />
                </View>

                {status ? <Text style={styles.error}>{status}</Text> : null}

                <AppButton
                  title={bookId ? "Save changes" : "Add book"}
                  onPress={handleSubmit}
                  loading={isSubmitting}
                  disabled={!isValid || !hasReferences}
                />
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.back()}
                  style={styles.cancelButton}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </Pressable>
              </>
            )}
          </Formik>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  keyboard: {
    flex: 1,
  },
  content: {
    padding: theme.spacing.medium,
    paddingBottom: theme.spacing.xlarge,
  },
  eyebrow: {
    color: theme.colors.primary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.6,
    marginBottom: 10,
  },
  stateText: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.body,
    lineHeight: 22,
    marginBottom: theme.spacing.medium,
    textAlign: "center",
  },
  error: {
    color: theme.colors.danger,
    fontSize: theme.typography.caption,
    lineHeight: 21,
    marginBottom: theme.spacing.medium,
    textAlign: "center",
  },
  title: {
    color: theme.colors.text,
    fontFamily: theme.typography.serif,
    fontSize: 34,
    lineHeight: 40,
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.body,
    lineHeight: theme.typography.lineHeight,
    marginBottom: theme.spacing.large,
    marginTop: 8,
  },
  groupTitle: {
    color: theme.colors.text,
    fontFamily: theme.typography.serif,
    fontSize: theme.typography.subheading,
    marginBottom: theme.spacing.medium,
    marginTop: theme.spacing.small,
  },
  referenceGroup: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    borderWidth: theme.borders.width,
    marginBottom: theme.spacing.medium,
    padding: theme.spacing.medium,
  },
  planGroup: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    borderWidth: theme.borders.width,
    marginBottom: theme.spacing.medium,
    padding: theme.spacing.medium,
  },
  referenceNotice: {
    backgroundColor: theme.colors.primarySurface,
    borderRadius: theme.radius.medium,
    marginBottom: theme.spacing.large,
    padding: theme.spacing.medium,
  },
  ownedRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: theme.spacing.medium,
    minHeight: 54,
  },
  ownedCopy: {
    flex: 1,
    marginRight: theme.spacing.medium,
  },
  ownedLabel: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: "600",
  },
  ownedHelp: {
    color: theme.colors.textMuted,
    fontSize: theme.typography.caption,
    marginTop: 3,
  },
  cancelButton: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    marginTop: theme.spacing.small,
  },
  cancelText: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.body,
    fontWeight: "600",
  },
});
