import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import ErrorBanner from "../../components/ErrorBanner";
import PrimaryButton from "../../components/PrimaryButton";
import StatusBadge from "../../components/StatusBadge";
import { COLORS, RADIUS, SPACING } from "../../constants/theme";
import { useApplications } from "../../context/ApplicationsContext";
import { toApiError } from "../../services/apiClient";
import { confirmAction, showMessage } from "../../utils/dialogs";

export default function ApplicationDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { applications, isLoading, deleteApplication, refreshApplication } = useApplications();
  const [refreshError, setRefreshError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const application = applications.find((app) => app.id === id);

  // Show the copy we already have at once, and get the latest version from the API.
  function refresh() {
    setRefreshError("");
    refreshApplication(id).catch((err) => {
      const error = toApiError(err);
      if (error.status !== 404) setRefreshError(error.message);
    });
  }

  useEffect(() => {
    if (!isLoading) refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isLoading]);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!application) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: "Application" }} />
        <Text style={styles.muted}>This application no longer exists.</Text>
      </View>
    );
  }

  function handleDelete() {
    confirmAction(
      "Delete application?",
      `This will permanently remove ${application!.company}.`,
      "Delete",
      async () => {
        setIsDeleting(true);
        try {
          await deleteApplication(application!.id);
          router.dismissTo("/applications");
          showMessage("Application deleted");
        } catch (err) {
          setIsDeleting(false);
          showMessage("Delete failed", toApiError(err).message);
        }
      }
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: application.company }} />

      {refreshError ? <ErrorBanner message={refreshError} onRetry={refresh} /> : null}

      <View style={styles.card}>
        <Text style={styles.company}>{application.company}</Text>
        <Text style={styles.position}>{application.position}</Text>
        <StatusBadge status={application.status} />

        <Text style={styles.label}>Location</Text>
        <Text style={styles.value}>{application.location}</Text>

        <Text style={styles.label}>Deadline</Text>
        <Text style={styles.value}>{application.deadline || "No deadline set"}</Text>

        <Text style={styles.label}>Notes</Text>
        <Text style={styles.value}>{application.notes || "No notes"}</Text>
      </View>

      <View style={styles.actions}>
        <PrimaryButton
          title="Edit"
          onPress={() =>
            router.push({ pathname: "/application/form", params: { id: application.id } })
          }
        />
        <View style={{ height: SPACING.sm }} />
        <PrimaryButton title="Delete" variant="danger" onPress={handleDelete} loading={isDeleting} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.background },
  muted: { color: COLORS.textMuted, fontSize: 16 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
  },
  company: { fontSize: 24, fontWeight: "800", color: COLORS.text },
  position: { fontSize: 16, color: COLORS.textMuted, marginBottom: SPACING.sm },
  label: { fontSize: 13, fontWeight: "700", color: COLORS.textMuted, marginTop: SPACING.md },
  value: { fontSize: 16, color: COLORS.text, marginTop: 2 },
  actions: { marginTop: SPACING.lg },
});
