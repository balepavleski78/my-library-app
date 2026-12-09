import { Formik } from "formik";
import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import * as Yup from "yup";
import { theme } from "../constants/theme";
import AppButton from "./AppButton";
import FormInput from "./FormInput";
import EmptyState from "./EmptyState";
import ErrorState from "./ErrorState";
import LoadingView from "./LoadingView";
import {
  createReferenceItem,
  deleteReferenceItem,
  listReferenceItems,
  renameReferenceItem,
} from "../lib/api";

const nameSchema = Yup.object({
  name: Yup.string().trim().required("Name is required."),
});

function getErrorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

const typeIcons = {
  authors: "person-outline",
  genres: "pricetag-outline",
  languages: "language-outline",
};

export default function ListManager({ type, label, userId }) {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingRowId, setDeletingRowId] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadItems() {
      try {
        const rows = await listReferenceItems(type, userId);
        if (isMounted) {
          setItems(rows);
        }
      } catch (error) {
        if (isMounted) {
          setLoadError(getErrorMessage(error));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadItems();

    return () => {
      isMounted = false;
    };
  }, [type, userId]);

  async function reloadItems() {
    setIsLoading(true);
    setLoadError("");

    try {
      setItems(await listReferenceItems(type, userId));
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }

  function openAddModal() {
    setEditingItem(null);
    setModalVisible(true);
  }

  function openRenameModal(item) {
    setEditingItem(item);
    setModalVisible(true);
  }

  async function saveItem(name) {
    if (editingItem) {
      const updatedItem = await renameReferenceItem(
        type,
        editingItem.$id,
        name,
        userId,
      );
      setItems((currentItems) =>
        currentItems.map((item) =>
          item.$id === editingItem.$id ? updatedItem : item,
        ),
      );
    } else {
      const newItem = await createReferenceItem(type, name, userId);
      setItems((currentItems) => [newItem, ...currentItems]);
    }

    setModalVisible(false);
  }

  async function deleteItem(item) {
    setDeletingRowId(item.$id);

    try {
      await deleteReferenceItem(type, item.$id, userId);
      setItems((currentItems) =>
        currentItems.filter((currentItem) => currentItem.$id !== item.$id),
      );
    } catch (error) {
      Alert.alert(`Can't delete ${label}`, getErrorMessage(error));
    } finally {
      setDeletingRowId("");
    }
  }

  function confirmDelete(item) {
    Alert.alert(
      `Delete ${label}?`,
      `Are you sure you want to delete "${item.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteItem(item),
        },
      ],
    );
  }

  function renderItem({ item }) {
    const isDeleting = deletingRowId === item.$id;

    return (
      <View style={styles.row}>
        <View style={styles.itemIcon}>
          <Ionicons
            color={theme.colors.primary}
            name={typeIcons[type]}
            size={18}
          />
        </View>
        <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Rename ${item.name}`}
            disabled={Boolean(deletingRowId)}
            onPress={() => openRenameModal(item)}
            style={styles.actionButton}
          >
            <Ionicons
              color={theme.colors.primary}
              name="create-outline"
              size={19}
            />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Delete ${item.name}`}
            disabled={Boolean(deletingRowId)}
            onPress={() => confirmDelete(item)}
            style={styles.actionButton}
          >
            {isDeleting ? (
              <ActivityIndicator size="small" color={theme.colors.danger} />
            ) : (
              <Ionicons
                color={theme.colors.danger}
                name="trash-outline"
                size={18}
              />
            )}
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppButton
        title={`Add ${label}`}
        onPress={openAddModal}
        icon="add"
      />

      {isLoading ? (
        <LoadingView message={`Loading ${type}...`} />
      ) : loadError ? (
        <ErrorState message={loadError} onRetry={reloadItems} />
      ) : (
        <FlatList
          contentContainerStyle={
            items.length === 0 ? styles.emptyList : styles.list
          }
          data={items}
          keyExtractor={(item) => item.$id}
          renderItem={renderItem}
          ListEmptyComponent={
            <EmptyState message={`No ${type} yet. Add your first ${label}.`} />
          }
        />
      )}

      <Modal
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
        transparent
        visible={modalVisible}
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.modalKeyboard}
          >
            <TouchableWithoutFeedback
              onPress={Keyboard.dismiss}
              accessible={false}
            >
              <View style={styles.modalCard}>
                <View style={styles.modalIcon}>
                  <Ionicons
                    color={theme.colors.primary}
                    name={typeIcons[type]}
                    size={21}
                  />
                </View>
                <Text style={styles.modalTitle}>
                  {editingItem ? `Rename ${label}` : `Add ${label}`}
                </Text>
                <Formik
                  enableReinitialize
                  initialValues={{ name: editingItem?.name || "" }}
                  validationSchema={nameSchema}
                  validateOnMount
                  onSubmit={async (values, { setStatus }) => {
                    setStatus("");

                    try {
                      await saveItem(values.name);
                    } catch (error) {
                      setStatus(getErrorMessage(error));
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
                    status,
                  }) => (
                    <>
                      <FormInput
                        label="Name"
                        value={values.name}
                        onChangeText={handleChange("name")}
                        onBlur={handleBlur("name")}
                        error={errors.name}
                        touched={touched.name}
                        icon="text-outline"
                        autoCapitalize="words"
                        returnKeyType="done"
                        placeholder={`Enter ${label} name`}
                      />
                      {status ? (
                        <Text style={styles.error}>{status}</Text>
                      ) : null}
                      <AppButton
                        title={editingItem ? "Save changes" : `Add ${label}`}
                        onPress={handleSubmit}
                        loading={isSubmitting}
                        disabled={!isValid}
                        icon={editingItem ? "checkmark" : "add"}
                      />
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => setModalVisible(false)}
                        style={styles.cancelButton}
                      >
                        <Text style={styles.cancelText}>Cancel</Text>
                      </Pressable>
                    </>
                  )}
                </Formik>
              </View>
            </TouchableWithoutFeedback>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    paddingTop: theme.spacing.small,
    paddingBottom: theme.spacing.large,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 24,
  },
  row: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    borderWidth: theme.borders.width,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: theme.spacing.small,
    minHeight: 72,
    paddingHorizontal: 12,
    paddingVertical: 10,
    ...theme.shadows.card,
  },
  itemIcon: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySurface,
    borderRadius: theme.radius.round,
    height: 38,
    justifyContent: "center",
    marginRight: theme.spacing.small,
    width: 38,
  },
  itemName: {
    color: theme.colors.text,
    flex: 1,
    fontFamily: theme.typography.serif,
    fontSize: theme.typography.subheading,
    marginRight: theme.spacing.small,
  },
  actions: {
    alignItems: "center",
    flexDirection: "row",
  },
  actionButton: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.round,
    height: 42,
    width: 38,
  },
  modalOverlay: {
    backgroundColor: theme.colors.overlay,
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  modalKeyboard: {
    justifyContent: "center",
  },
  modalCard: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.large,
    padding: theme.spacing.large,
  },
  modalIcon: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySurface,
    borderRadius: theme.radius.round,
    height: 46,
    justifyContent: "center",
    marginBottom: theme.spacing.medium,
    width: 46,
  },
  modalTitle: {
    color: theme.colors.text,
    fontFamily: theme.typography.serif,
    fontSize: theme.typography.heading,
    marginBottom: theme.spacing.large,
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
