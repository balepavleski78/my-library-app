import { Ionicons } from "@expo/vector-icons";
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
  icon,
  ...inputProps
}) {
  const showError = Boolean(touched && error);
  const isMultiline = Boolean(inputProps.multiline);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.inputShell,
          isMultiline && styles.multilineShell,
          showError && styles.inputError,
        ]}
      >
        {icon ? (
          <Ionicons
            color={theme.colors.textMuted}
            name={icon}
            size={18}
            style={styles.icon}
          />
        ) : null}
        <TextInput
          {...inputProps}
          value={value}
          onChangeText={onChangeText}
          onBlur={onBlur}
          placeholderTextColor={theme.colors.textMuted}
          style={[styles.input, isMultiline && styles.multilineInput, inputStyle]}
        />
      </View>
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
    fontSize: theme.typography.caption,
    fontWeight: "600",
    marginBottom: theme.spacing.small,
  },
  inputShell: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.borderStrong,
    borderRadius: theme.radius.small,
    borderWidth: theme.borders.width,
    flexDirection: "row",
    minHeight: 52,
    paddingHorizontal: 14,
  },
  multilineShell: {
    alignItems: "flex-start",
  },
  icon: {
    marginRight: 10,
    marginTop: 1,
  },
  input: {
    color: theme.colors.text,
    flex: 1,
    fontSize: 16,
    minHeight: 50,
    paddingVertical: 10,
  },
  multilineInput: {
    alignSelf: "stretch",
    minHeight: 110,
  },
  inputError: {
    borderColor: theme.colors.danger,
  },
  error: {
    color: theme.colors.danger,
    fontSize: theme.typography.caption,
    marginTop: theme.spacing.xsmall,
  },
});
