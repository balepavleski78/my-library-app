import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import ListManager from "../../components/ListManager";
import { theme } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";

const referenceTypes = [
  { id: "authors", label: "Authors", singular: "author" },
  { id: "genres", label: "Genres", singular: "genre" },
  { id: "languages", label: "Languages", singular: "language" },
];

export default function ManageScreen() {
  const [activeType, setActiveType] = useState(referenceTypes[0]);
  const { user } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Manage your library</Text>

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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  title: {
    color: theme.colors.text,
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 20,
  },
  segmentedControl: {
    backgroundColor: theme.colors.segmentedSurface,
    borderRadius: 10,
    flexDirection: "row",
    marginBottom: 20,
    padding: 4,
  },
  segment: {
    alignItems: "center",
    borderRadius: 7,
    flex: 1,
    justifyContent: "center",
    minHeight: 42,
    paddingHorizontal: 4,
  },
  selectedSegment: {
    backgroundColor: theme.colors.surface,
  },
  segmentText: {
    color: theme.colors.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },
  selectedSegmentText: {
    color: theme.colors.primary,
  },
});
