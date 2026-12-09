import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ListManager from "../../components/ListManager";
import { theme } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";

const referenceTypes = [
  { id: "authors", label: "Authors", singular: "author", icon: "person-outline" },
  { id: "genres", label: "Genres", singular: "genre", icon: "pricetag-outline" },
  { id: "languages", label: "Languages", singular: "language", icon: "language-outline" },
];

export default function ManageScreen() {
  const [activeType, setActiveType] = useState(referenceTypes[0]);
  const { user } = useAuth();

  return (
    <SafeAreaView edges={["top"]} style={styles.container}>
      <View style={styles.heading}>
        <Text style={styles.eyebrow}>MAKE IT YOURS</Text>
        <Text style={styles.title}>Library details</Text>
        <Text style={styles.subtitle}>
          Keep the people and subjects behind your books close at hand.
        </Text>
      </View>

      <View style={styles.segmentedControl}>
        {referenceTypes.map((referenceType) => {
          const isSelected = activeType.id === referenceType.id;

          return (
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
              key={referenceType.id}
              onPress={() => setActiveType(referenceType)}
              style={[
                styles.segment,
                isSelected && styles.selectedSegment,
              ]}
            >
              <Ionicons
                color={
                  isSelected
                    ? theme.colors.primary
                    : theme.colors.textSecondary
                }
                name={referenceType.icon}
                size={17}
              />
              <Text
                style={[
                  styles.segmentText,
                  isSelected && styles.selectedSegmentText,
                ]}
              >
                {referenceType.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ListManager
        key={activeType.id}
        type={activeType.id}
        label={activeType.singular}
        userId={user?.$id}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
    flex: 1,
    paddingHorizontal: theme.spacing.medium,
    paddingTop: theme.spacing.medium,
  },
  heading: {
    marginBottom: theme.spacing.medium,
  },
  eyebrow: {
    color: theme.colors.primary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: theme.spacing.small,
  },
  title: {
    color: theme.colors.text,
    fontFamily: theme.typography.serif,
    fontSize: theme.typography.title,
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.body,
    lineHeight: theme.typography.lineHeight,
    marginTop: theme.spacing.small,
  },
  segmentedControl: {
    backgroundColor: theme.colors.segmentedSurface,
    borderRadius: theme.radius.medium,
    flexDirection: "row",
    marginBottom: theme.spacing.medium,
    padding: theme.spacing.xsmall,
  },
  segment: {
    alignItems: "center",
    borderRadius: theme.radius.small,
    flex: 1,
    justifyContent: "center",
    minHeight: 58,
    paddingHorizontal: 3,
  },
  selectedSegment: {
    backgroundColor: theme.colors.surface,
    ...theme.shadows.card,
  },
  segmentText: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    fontWeight: "600",
    marginTop: 3,
  },
  selectedSegmentText: {
    color: theme.colors.primary,
  },
});
