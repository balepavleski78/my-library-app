import { Formik } from "formik";
import { Link, router } from "expo-router";
import { useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import * as Yup from "yup";
import AppButton from "../../components/AppButton";
import FormInput from "../../components/FormInput";
import { theme } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";

const registerSchema = Yup.object({
  name: Yup.string().trim().required("Name is required."),
  email: Yup.string().trim().email("Enter a valid email address.").required("Email is required."),
  password: Yup.string()
    .min(8, "Password must be at least 8 characters.")
    .required("Password is required."),
});

function getErrorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

export default function RegisterScreen() {
  const { register } = useAuth();
  const [submitError, setSubmitError] = useState("");

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View>
            <Text style={styles.title}>Create your account</Text>
            <Text style={styles.subtitle}>Start building your library.</Text>

            <Formik
              initialValues={{ name: "", email: "", password: "" }}
              validationSchema={registerSchema}
              validateOnMount
              onSubmit={async (values) => {
                setSubmitError("");

                try {
                  await register(values);
                  router.replace("/(tabs)/profile");
                } catch (error) {
                  setSubmitError(getErrorMessage(error));
                }
              }}
            >
              {({
                values,
                errors,
                touched,
                handleChange,
                handleBlur,
                handleSubmit,
                isSubmitting,
                isValid,
              }) => (
                <>
                  <FormInput
                    label="Name"
                    value={values.name}
                    onChangeText={handleChange("name")}
                    onBlur={handleBlur("name")}
                    error={errors.name}
                    touched={touched.name}
                    autoCapitalize="words"
                    autoComplete="name"
                    textContentType="name"
                    placeholder="Your name"
                  />
                  <FormInput
                    label="Email"
                    value={values.email}
                    onChangeText={handleChange("email")}
                    onBlur={handleBlur("email")}
                    error={errors.email}
                    touched={touched.email}
                    autoCapitalize="none"
                    autoComplete="email"
                    keyboardType="email-address"
                    textContentType="emailAddress"
                    placeholder="you@example.com"
                  />
                  <FormInput
                    label="Password"
                    value={values.password}
                    onChangeText={handleChange("password")}
                    onBlur={handleBlur("password")}
                    error={errors.password}
                    touched={touched.password}
                    autoCapitalize="none"
                    autoComplete="new-password"
                    secureTextEntry
                    textContentType="newPassword"
                    placeholder="At least 8 characters"
                  />

                  {submitError ? (
                    <Text style={styles.submitError}>{submitError}</Text>
                  ) : null}

                  <AppButton
                    title="Create account"
                    onPress={handleSubmit}
                    loading={isSubmitting}
                    disabled={!isValid}
                  />
                </>
              )}
            </Formik>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <Link href="/(auth)/login" style={styles.link}>
                Sign in
              </Link>
            </View>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 36,
  },
  title: {
    color: theme.colors.text,
    fontSize: 30,
    fontWeight: "700",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontSize: 16,
    marginBottom: 28,
    textAlign: "center",
  },
  submitError: {
    color: theme.colors.danger,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 16,
  },
  footer: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
  },
  footerText: {
    color: theme.colors.textSecondary,
    fontSize: 15,
  },
  link: {
    color: theme.colors.primary,
    fontSize: 15,
    fontWeight: "600",
  },
});
