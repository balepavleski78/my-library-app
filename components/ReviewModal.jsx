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
                showsVerticalScrollIndicator={false}
              >
                <Text style={styles.eyebrow}>A NOTE TO YOURSELF</Text>
                <Text style={styles.title}>
                  {initialRating ? "Revisit your thoughts" : "How was the journey?"}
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
                      <Text style={styles.fieldLabel}>Your rating</Text>
                      <StarRating
                        rating={Number(values.rating) || 0}
                        size={30}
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
                        icon="chatbox-ellipses-outline"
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
                        icon="checkmark"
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
    padding: theme.spacing.large,
  },
  eyebrow: {
    color: theme.colors.primary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.4,
    marginBottom: theme.spacing.small,
  },
  title: {
    color: theme.colors.text,
    fontFamily: theme.typography.serif,
    fontSize: theme.typography.heading,
    lineHeight: 29,
    marginBottom: theme.spacing.large,
  },
  fieldLabel: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: "600",
    marginBottom: theme.spacing.small,
  },
  reviewInput: {
    minHeight: 110,
    paddingTop: 12,
  },
  counter: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.caption,
    marginBottom: theme.spacing.medium,
    marginTop: -10,
    textAlign: "right",
  },
  error: {
    color: theme.colors.danger,
    fontSize: theme.typography.caption,
    marginBottom: theme.spacing.medium,
    marginTop: theme.spacing.small,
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
