import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { theme } from "../constants/theme";

function getPaletteIndex(value = "") {
  let total = 0;
  for (let index = 0; index < value.length; index += 1) {
    total += value.charCodeAt(index);
  }
  return total % theme.colors.coverPalette.length;
}

export default function BookCover({
  title,
  author,
  seed,
  variant = "card",
}) {
  const isLarge = variant === "detail";
  const coverColor =
    theme.colors.coverPalette[getPaletteIndex(seed || title)];

  return (
    <View
      accessibilityLabel={`Cover illustration for ${title}`}
      style={[
        styles.cover,
        isLarge ? styles.large : styles.card,
        { backgroundColor: coverColor },
      ]}
    >
      <View style={styles.spine} />
      <View style={styles.inner}>
        <Ionicons
          color="rgba(255, 250, 239, 0.82)"
          name="leaf-outline"
          size={isLarge ? 31 : 23}
          style={styles.icon}
        />
        <View style={styles.rule} />
        <Text
          numberOfLines={isLarge ? 4 : 3}
          style={[styles.title, isLarge && styles.largeTitle]}
        >
          {title}
        </Text>
        <Text numberOfLines={1} style={styles.author}>
          {author}
        </Text>
        <Text style={styles.imprint}>MY LIBRARY</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: {
    borderRadius: theme.radius.small,
    overflow: "hidden",
    ...theme.shadows.cover,
  },
  card: {
    height: 156,
    width: "100%",
  },
  large: {
    height: 244,
    width: 164,
  },
  spine: {
    backgroundColor: "rgba(20, 20, 17, 0.13)",
    bottom: 0,
    left: 11,
    position: "absolute",
    top: 0,
    width: 1,
  },
  inner: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 15,
    paddingVertical: 13,
  },
  icon: {
    marginBottom: 8,
  },
  rule: {
    backgroundColor: "rgba(255, 250, 239, 0.5)",
    height: 1,
    marginBottom: 10,
    width: "48%",
  },
  title: {
    color: "#FFFAEF",
    fontFamily: theme.typography.serif,
    fontSize: 15,
    lineHeight: 19,
    textAlign: "center",
  },
  largeTitle: {
    fontSize: 20,
    lineHeight: 25,
  },
  author: {
    color: "rgba(255, 250, 239, 0.83)",
    fontSize: 10,
    marginTop: 7,
    textAlign: "center",
  },
  imprint: {
    bottom: 10,
    color: "rgba(255, 250, 239, 0.58)",
    fontSize: 7,
    letterSpacing: 1.4,
    position: "absolute",
  },
});
