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
import { SafeAreaView } from "react-native-safe-area-context";
import * as Yup from "yup";
import AuthIntro from "../../components/AuthIntro";
import AppButton from "../../components/AppButton";
import FormInput from "../../components/FormInput";
import { theme } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";

const loginSchema = Yup.object({
  email: Yup.string().trim().email("Enter a valid email address.").required("Email is required."),
  password: Yup.string().required("Password is required."),
});

function getErrorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

export default function LoginScreen() {
  const { login } = useAuth();
  const [submitError, setSubmitError] = useState("");

  return (
    <SafeAreaView style={styles.container}>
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
          <View>
            <AuthIntro
              title="A world between\nthe pages."
              subtitle="Come back to the stories and reading moments you have collected."
            />

            <Formik
              initialValues={{ email: "", password: "" }}
              validationSchema={loginSchema}
              validateOnMount
              onSubmit={async (values) => {
                setSubmitError("");

                try {
                  await login(values);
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
                    label="Email"
                    value={values.email}
                    onChangeText={handleChange("email")}
                    onBlur={handleBlur("email")}
                    error={errors.email}
                    touched={touched.email}
                    icon="mail-outline"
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
                    icon="lock-closed-outline"
                    autoCapitalize="none"
                    autoComplete="password"
                    secureTextEntry
                    textContentType="password"
                    placeholder="Your password"
                  />

                  {submitError ? (
                    <Text style={styles.submitError}>{submitError}</Text>
                  ) : null}

                  <AppButton
                    title="Sign in"
                    onPress={handleSubmit}
                    loading={isSubmitting}
                    disabled={!isValid}
                  />
                </>
              )}
            </Formik>

            <View style={styles.footer}>
              <Text style={styles.footerText}>New to My Library? </Text>
              <Link href="/(auth)/register" style={styles.link}>
                Create an account
              </Link>
            </View>
          </View>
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
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: theme.spacing.large,
    paddingVertical: theme.spacing.xlarge,
  },
  submitError: {
    color: theme.colors.danger,
    fontSize: theme.typography.caption,
    lineHeight: 21,
    marginBottom: theme.spacing.medium,
  },
  footer: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    marginTop: theme.spacing.large,
  },
  footerText: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.caption,
  },
  link: {
    color: theme.colors.primary,
    fontSize: theme.typography.caption,
    fontWeight: "600",
  },
});
