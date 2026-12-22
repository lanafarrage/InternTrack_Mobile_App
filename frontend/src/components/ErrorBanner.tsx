import { Pressable, StyleSheet, Text } from "react-native";
import { COLORS, RADIUS, SPACING } from "../constants/theme";

type Props = { message: string; onRetry: () => void };

export default function ErrorBanner({ message, onRetry }: Props) {
  return (
    <Pressable onPress={onRetry} accessibilityRole="button" style={styles.banner}>
      <Text style={styles.text}>{message}</Text>
      <Text style={styles.retry}>Try again</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: "#fee2e2",
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.md,
  },
  text: { color: COLORS.danger, textAlign: "center" },
  retry: { color: COLORS.danger, textAlign: "center", fontWeight: "700", marginTop: SPACING.xs },
});
