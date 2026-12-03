import { StyleSheet, Text, TextInput, View } from "react-native";
import { theme } from "../constants/theme";

export default function FormInput({
  label,
  value,
  onChangeText,
  onBlur,
  error,
  touched,
  inputStyle,
  ...inputProps
}) {
  const showError = Boolean(touched && error);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...inputProps}
        value={value}
        onChangeText={onChangeText}
        onBlur={onBlur}
        placeholderTextColor={theme.colors.textMuted}
        style={[
          styles.input,
          showError && styles.inputError,
          inputStyle,
        ]}
      />
      {showError && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 7,
  },
  input: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.borderStrong,
    borderRadius: 8,
    borderWidth: 1,
    color: theme.colors.text,
    fontSize: 16,
    minHeight: 48,
    paddingHorizontal: 12,
  },
  inputError: {
    borderColor: theme.colors.danger,
  },
  error: {
    color: theme.colors.danger,
    fontSize: 13,
    marginTop: 5,
  },
});
