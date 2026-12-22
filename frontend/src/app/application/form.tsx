import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import FilterChips from "../../components/FilterChips";
import FormField from "../../components/FormField";
import PrimaryButton from "../../components/PrimaryButton";
import { COLORS, SPACING } from "../../constants/theme";
import { useApplications } from "../../context/ApplicationsContext";
import { ApplicationInput, applicationSchema } from "../../schemas/applicationSchema";
import { toApiError } from "../../services/apiClient";
import { Application, APPLICATION_STATUSES, ApplicationStatus } from "../../types/application";
import { showMessage } from "../../utils/dialogs";

type FormErrors = Partial<Record<keyof ApplicationInput, string>>;

// If an id was passed, we are editing that application; otherwise adding a new one.
export default function ApplicationFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { applications, isLoading } = useApplications();
  const existing = id ? applications.find((app) => app.id === id) : undefined;

  if (id && !existing) {
    return (
      <View style={styles.center}>
        {isLoading ? (
          <ActivityIndicator size="large" color={COLORS.primary} />
        ) : (
          <Text style={styles.muted}>This application no longer exists.</Text>
        )}
      </View>
    );
  }
  return <ApplicationForm existing={existing} />;
}

function ApplicationForm({ existing }: { existing?: Application }) {
  const router = useRouter();
  const { addApplication, updateApplication } = useApplications();

  const [company, setCompany] = useState(existing?.company ?? "");
  const [position, setPosition] = useState(existing?.position ?? "");
  const [status, setStatus] = useState<ApplicationStatus>(existing?.status ?? "Interested");
  const [location, setLocation] = useState(existing?.location ?? "");
  const [deadline, setDeadline] = useState(existing?.deadline ?? "");
  const [notes, setNotes] = useState(existing?.notes ?? "");
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSaving, setIsSaving] = useState(false);

  async function handleSave() {
    // 1. Validate with Zod; show messages and stop if invalid.
    const result = applicationSchema.safeParse({
      company, position, status, location, deadline, notes,
    });
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      setErrors({
        company: fieldErrors.company?.[0],
        position: fieldErrors.position?.[0],
        location: fieldErrors.location?.[0],
        deadline: fieldErrors.deadline?.[0],
        notes: fieldErrors.notes?.[0],
      });
      return;
    }
    setErrors({});

    // 2. Save through the context (sends it to the API, then updates the shared list).
    setIsSaving(true);
    try {
      if (existing) await updateApplication(existing.id, result.data);
      else await addApplication(result.data);
      router.back();
      showMessage(existing ? "Application updated" : "Application added");
    } catch (err) {
      const error = toApiError(err);
      setErrors(error.fields);
      setIsSaving(false);
      showMessage("Could not save", error.message);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={90}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Stack.Screen
          options={{ title: existing ? "Edit application" : "Add application" }}
        />

        <FormField label="Company" value={company} onChangeText={setCompany}
          error={errors.company} placeholder="e.g. Spotify" />
        <FormField label="Position" value={position} onChangeText={setPosition}
          error={errors.position} placeholder="e.g. Mobile Developer Intern" />
        <FormField label="Location" value={location} onChangeText={setLocation}
          error={errors.location} placeholder="e.g. Beirut or Remote" />

        <Text style={styles.label}>Status</Text>
        <FilterChips options={APPLICATION_STATUSES} selected={status} onSelect={setStatus} />

        <FormField label="Deadline (optional)" value={deadline} onChangeText={setDeadline}
          error={errors.deadline} placeholder="YYYY-MM-DD" autoCapitalize="none" />
        <FormField label="Notes (optional)" value={notes} onChangeText={setNotes}
          error={errors.notes} placeholder="Anything worth remembering"
          multiline style={{ minHeight: 90, textAlignVertical: "top" }} />

        <PrimaryButton
          title={existing ? "Save changes" : "Add application"}
          onPress={handleSave}
          loading={isSaving}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.background },
  muted: { color: COLORS.textMuted, fontSize: 16 },
  content: { padding: SPACING.md, paddingBottom: SPACING.xl },
  label: { fontSize: 14, fontWeight: "600", color: COLORS.text },
});
