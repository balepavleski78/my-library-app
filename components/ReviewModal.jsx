import { Formik } from "formik";
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import * as Yup from "yup";
import { theme } from "../constants/theme";
import AppButton from "./AppButton";
import FormInput from "./FormInput";
import StarRating from "./StarRating";

const reviewSchema = Yup.object({
  rating: Yup.number()
    .typeError("Choose a star rating.")
    .integer("Choose a star rating.")
    .min(1, "Choose at least 1 star.")
    .max(5, "Choose no more than 5 stars.")
    .required("Rating is required."),
  review: Yup.string().max(500, "Review must be 500 characters or fewer."),
});

export default function ReviewModal({
  visible,
  initialRating,
  initialReview,
  onClose,
  onSave,
}) {
  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      transparent
      visible={visible}
    >
      <View style={styles.overlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboard}
        >
          <TouchableWithoutFeedback
            onPress={Keyboard.dismiss}
            accessible={false}
          >
            <View style={styles.modalCard}>
              <ScrollView
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
              >
                <Text style={styles.title}>
                  {initialRating ? "Edit your review" : "Rate this book"}
                </Text>

                <Formik
                  enableReinitialize
                  initialValues={{
                    rating: initialRating || 0,
                    review: initialReview || "",
                  }}
                  validationSchema={reviewSchema}
                  onSubmit={async (values, { setStatus }) => {
                    setStatus("");

                    try {
                      await onSave({
                        rating: values.rating,
                        review: values.review,
                      });
                    } catch (error) {
                      setStatus(
                        error instanceof Error
                          ? error.message
                          : String(error),
                      );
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
                  }) => (
                    <>
                      <Text style={styles.fieldLabel}>Rating</Text>
                      <StarRating
                        rating={Number(values.rating) || 0}
                        onChange={(rating) => {
                          setFieldValue("rating", rating);
                          setFieldTouched("rating", true);
                        }}
                      />
                      {touched.rating && errors.rating ? (
                        <Text style={styles.error}>{errors.rating}</Text>
                      ) : null}

                      <FormInput
                        label="Review (optional)"
                        value={values.review}
                        onChangeText={handleChange("review")}
                        onBlur={handleBlur("review")}
                        error={errors.review}
                        touched={touched.review}
                        inputStyle={styles.reviewInput}
                        multiline
                        numberOfLines={5}
                        maxLength={500}
                        textAlignVertical="top"
                        placeholder="What did you think of the book?"
                      />
                      <Text style={styles.counter}>
                        {values.review.length}/500
                      </Text>
                      {status ? (
                        <Text style={styles.error}>{status}</Text>
                      ) : null}

                      <AppButton
                        title="Save review"
                        onPress={handleSubmit}
                        loading={isSubmitting}
                        disabled={isSubmitting}
                      />
                      <Pressable
                        accessibilityRole="button"
                        onPress={onClose}
                        style={styles.cancelButton}
                      >
                        <Text style={styles.cancelText}>Cancel</Text>
                      </Pressable>
                    </>
                  )}
                </Formik>
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    backgroundColor: theme.colors.overlay,
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  keyboard: {
    justifyContent: "center",
  },
  modalCard: {
    backgroundColor: theme.colors.background,
    borderRadius: 12,
    maxHeight: "90%",
  },
  content: {
    padding: 20,
  },
  title: {
    color: theme.colors.text,
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 20,
  },
  fieldLabel: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 6,
  },
  reviewInput: {
    minHeight: 110,
    paddingTop: 12,
  },
  counter: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    marginBottom: 14,
    marginTop: -10,
    textAlign: "right",
  },
  error: {
    color: theme.colors.danger,
    fontSize: 13,
    marginBottom: 12,
    marginTop: 6,
  },
  cancelButton: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    marginTop: 8,
  },
  cancelText: {
    color: theme.colors.textSecondary,
    fontSize: 15,
    fontWeight: "600",
  },
});
