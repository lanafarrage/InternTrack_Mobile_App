import { Redirect, useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import PrimaryButton from "../components/PrimaryButton";
import { COLORS, SPACING } from "../constants/theme";
import { useAuth } from "../context/AuthContext";

export default function Welcome() {
  const router = useRouter();
  const { isLoggedIn, notice } = useAuth();

  if (isLoggedIn) return <Redirect href="/dashboard" />;

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.logo}>InternTrack</Text>
        <Text style={styles.tagline}>Your Internship Journey, Organized.</Text>
        <Text style={styles.description}>
          Keep every internship application, deadline, and status in one place.
        </Text>
      </View>

      <View style={{ gap: 12 }}>
        {notice ? <Text style={styles.notice}>{notice}</Text> : null}
        <PrimaryButton title="Log in" onPress={() => router.push("/login")} />
        <PrimaryButton
          title="Create account"
          variant="secondary"
          onPress={() => router.push("/signup")}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.lg,
    justifyContent: "space-between",
  },
  hero: { flex: 1, justifyContent: "center" },
  logo: {
    fontSize: 40,
    fontWeight: "800",
    color: COLORS.primary,
    marginBottom: SPACING.sm,
  },
  tagline: {
    fontSize: 20,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  notice: { color: COLORS.danger, textAlign: "center", fontSize: 15 },
  description: { fontSize: 16, color: COLORS.textMuted, lineHeight: 24 },
});
