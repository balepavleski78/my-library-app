import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { theme } from "../constants/theme";

export default function FormSelect({
  label,
  value,
  options,
  onChange,
  onBlur,
  error,
  touched,
  placeholder,
}) {
  const [modalVisible, setModalVisible] = useState(false);
  const selectedOption = options.find((option) => option.value === value);
  const showError = Boolean(touched && error);

  function chooseOption(option) {
    onChange(option.value);
    onBlur();
    setModalVisible(false);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selectedOption?.label || placeholder}`}
        accessibilityState={{ disabled: options.length === 0 }}
        disabled={options.length === 0}
        onPress={() => setModalVisible(true)}
        style={({ pressed }) => [
          styles.input,
          showError && styles.inputError,
          pressed && styles.pressed,
        ]}
      >
        <Text
          style={[
            styles.value,
            !selectedOption && styles.placeholder,
          ]}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </Text>
        <Ionicons
          color={theme.colors.textMuted}
          name="chevron-down"
          size={18}
        />
      </Pressable>
      {showError && <Text style={styles.error}>{error}</Text>}

      <Modal
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
        transparent
        visible={modalVisible}
      >
        <View style={styles.overlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalEyebrow}>SELECT {label.toUpperCase()}</Text>
            <Text style={styles.modalTitle}>Choose an option</Text>
            <FlatList
              data={options}
              keyExtractor={(option) => option.value}
              renderItem={({ item }) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: item.value === value }}
                  onPress={() => chooseOption(item)}
                  style={[
                    styles.option,
                    item.value === value && styles.selectedOption,
                  ]}
                >
                  <Text style={styles.optionText}>{item.label}</Text>
                  {item.value === value ? (
                    <Ionicons
                      color={theme.colors.primary}
                      name="checkmark"
                      size={19}
                    />
                  ) : null}
                </Pressable>
              )}
              ListEmptyComponent={
                <Text style={styles.emptyText}>No options available.</Text>
              }
            />
            <Pressable
              accessibilityRole="button"
              onPress={() => setModalVisible(false)}
              style={styles.cancelButton}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
  input: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.borderStrong,
    borderRadius: theme.radius.small,
    borderWidth: theme.borders.width,
    flexDirection: "row",
    minHeight: 52,
    paddingHorizontal: 14,
  },
  inputError: {
    borderColor: theme.colors.danger,
  },
  pressed: {
    backgroundColor: theme.colors.surfaceMuted,
  },
  value: {
    color: theme.colors.text,
    flex: 1,
    fontSize: 16,
    paddingVertical: 13,
  },
  placeholder: {
    color: theme.colors.textMuted,
  },
  error: {
    color: theme.colors.danger,
    fontSize: theme.typography.caption,
    marginTop: theme.spacing.xsmall,
  },
  overlay: {
    backgroundColor: theme.colors.overlay,
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.large,
    maxHeight: "80%",
    padding: theme.spacing.large,
  },
  modalEyebrow: {
    color: theme.colors.primary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.4,
    marginBottom: 5,
  },
  modalTitle: {
    color: theme.colors.text,
    fontFamily: theme.typography.serif,
    fontSize: theme.typography.heading,
    marginBottom: theme.spacing.medium,
  },
  option: {
    alignItems: "center",
    borderBottomColor: theme.colors.border,
    borderBottomWidth: theme.borders.width,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 54,
    paddingHorizontal: theme.spacing.small,
  },
  selectedOption: {
    backgroundColor: theme.colors.primarySurface,
  },
  optionText: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    paddingVertical: theme.spacing.medium,
  },
  cancelButton: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    marginTop: 8,
  },
  cancelText: {
    color: theme.colors.textSecondary,
    fontSize: 15,
    fontWeight: "600",
  },
});
