import { Ionicons } from "@expo/vector-icons";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { theme } from "../constants/theme";

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest added", icon: "time-outline" },
  { value: "oldest", label: "Oldest added", icon: "hourglass-outline" },
  { value: "title_asc", label: "Title (A–Z)", icon: "text-outline" },
  { value: "title_desc", label: "Title (Z–A)", icon: "text-outline" },
  { value: "author_asc", label: "Author (A–Z)", icon: "person-outline" },
  { value: "author_desc", label: "Author (Z–A)", icon: "person-outline" },
  { value: "pages_asc", label: "Pages (fewest first)", icon: "reader-outline" },
  { value: "pages_desc", label: "Pages (most first)", icon: "reader-outline" },
  { value: "rating_desc", label: "Rating (highest first)", icon: "star-outline" },
  { value: "rating_asc", label: "Rating (lowest first)", icon: "star-outline" },
];

export default function SortSheet({
  visible,
  selectedValue,
  onSelect,
  onClose,
}) {
  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      transparent
      visible={visible}
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityLabel="Close sort options"
          accessibilityRole="button"
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
        <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <View style={styles.header}>
              <View>
                <Text style={styles.eyebrow}>MAKE IT YOURS</Text>
                <Text style={styles.title}>Sort your books</Text>
              </View>
              <Pressable
                accessibilityLabel="Close sort options"
                accessibilityRole="button"
                onPress={onClose}
                style={styles.closeButton}
              >
                <Ionicons
                  color={theme.colors.textSecondary}
                  name="close"
                  size={21}
                />
              </Pressable>
            </View>
            <ScrollView
              contentContainerStyle={styles.options}
              style={styles.scrollView}
              showsVerticalScrollIndicator={false}
            >
              {SORT_OPTIONS.map((option) => {
                const isSelected = option.value === selectedValue;

                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    key={option.value}
                    onPress={() => onSelect(option.value)}
                    style={({ pressed }) => [
                      styles.option,
                      isSelected && styles.selectedOption,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Ionicons
                      color={
                        isSelected
                          ? theme.colors.primary
                          : theme.colors.textMuted
                      }
                      name={option.icon}
                      size={19}
                    />
                    <Text
                      style={[
                        styles.optionLabel,
                        isSelected && styles.selectedLabel,
                      ]}
                    >
                      {option.label}
                    </Text>
                    {isSelected ? (
                      <Ionicons
                        color={theme.colors.primary}
                        name="checkmark"
                        size={20}
                      />
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    backgroundColor: theme.colors.overlay,
    flex: 1,
    justifyContent: "flex-end",
  },
  safeArea: {
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: theme.radius.large,
    borderTopRightRadius: theme.radius.large,
    maxHeight: "86%",
    overflow: "hidden",
  },
  sheet: {
    paddingHorizontal: theme.spacing.large,
    paddingBottom: theme.spacing.small,
  },
  handle: {
    alignSelf: "center",
    backgroundColor: theme.colors.borderStrong,
    borderRadius: theme.radius.round,
    height: 4,
    marginBottom: theme.spacing.medium,
    marginTop: theme.spacing.small,
    width: 38,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: theme.spacing.medium,
  },
  eyebrow: {
    color: theme.colors.primary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  title: {
    color: theme.colors.text,
    fontFamily: theme.typography.serif,
    fontSize: theme.typography.heading,
  },
  closeButton: {
    alignItems: "center",
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.round,
    height: 38,
    justifyContent: "center",
    width: 38,
  },
  options: {
    paddingBottom: theme.spacing.medium,
  },
  scrollView: {
    flexShrink: 1,
  },
  option: {
    alignItems: "center",
    borderRadius: theme.radius.small,
    flexDirection: "row",
    minHeight: 48,
    paddingHorizontal: theme.spacing.small,
  },
  selectedOption: {
    backgroundColor: theme.colors.primarySurface,
  },
  optionLabel: {
    color: theme.colors.text,
    flex: 1,
    fontSize: theme.typography.body,
    marginLeft: theme.spacing.medium,
  },
  selectedLabel: {
    color: theme.colors.primaryDark,
    fontWeight: "600",
  },
  pressed: {
    opacity: 0.75,
  },
});
