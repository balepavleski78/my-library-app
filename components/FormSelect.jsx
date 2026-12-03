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
        disabled={options.length === 0}
        onPress={() => setModalVisible(true)}
        style={[styles.input, showError && styles.inputError]}
      >
        <Text
          style={[
            styles.value,
            !selectedOption && styles.placeholder,
          ]}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </Text>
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
            <Text style={styles.modalTitle}>Choose {label.toLowerCase()}</Text>
            <FlatList
              data={options}
              keyExtractor={(option) => option.value}
              renderItem={({ item }) => (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => chooseOption(item)}
                  style={styles.option}
                >
                  <Text style={styles.optionText}>{item.label}</Text>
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
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 7,
  },
  input: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.borderStrong,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 48,
    paddingHorizontal: 12,
  },
  inputError: {
    borderColor: theme.colors.danger,
  },
  value: {
    color: theme.colors.text,
    fontSize: 16,
  },
  placeholder: {
    color: theme.colors.textMuted,
  },
  error: {
    color: theme.colors.danger,
    fontSize: 13,
    marginTop: 5,
  },
  overlay: {
    backgroundColor: theme.colors.overlay,
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: theme.colors.background,
    borderRadius: 12,
    maxHeight: "80%",
    padding: 20,
  },
  modalTitle: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 12,
  },
  option: {
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
    justifyContent: "center",
    minHeight: 48,
  },
  optionText: {
    color: theme.colors.text,
    fontSize: 16,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    paddingVertical: 16,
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
