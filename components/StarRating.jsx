import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, View } from "react-native";
import { theme } from "../constants/theme";

const STAR_VALUES = [1, 2, 3, 4, 5];

export default function StarRating({
  rating = 0,
  onChange,
  size = 28,
  disabled = false,
}) {
  const isReadOnly = disabled || !onChange;

  return (
    <View
      accessibilityLabel={`${rating} out of 5 stars`}
      style={styles.container}
    >
      {STAR_VALUES.map((value) => {
        const star = (
          <Ionicons
            color={value <= rating ? theme.colors.star : theme.colors.neutral}
            name={value <= rating ? "star" : "star-outline"}
            size={size}
          />
        );

        if (isReadOnly) {
          return <View key={value}>{star}</View>;
        }

        return (
          <Pressable
            accessibilityLabel={`${value} star${value === 1 ? "" : "s"}`}
            accessibilityRole="button"
            key={value}
            onPress={() => onChange(value)}
            style={styles.starButton}
          >
            {star}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    flexDirection: "row",
  },
  starButton: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 40,
    minWidth: 40,
  },
});
