import { Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { COLORS } from "../constants/theme";
import { ApplicationsProvider } from "../context/ApplicationsContext";
import { AuthProvider, useAuth } from "../context/AuthContext";

export default function Layout() {
  return (
    <AuthProvider>
      <ApplicationsProvider>
        <Screens />
      </ApplicationsProvider>
    </AuthProvider>
  );
}

function Screens() {
  const { isLoggedIn, isRestoring } = useAuth();

  // Wait for the saved login, so a logged-in user does not see the Welcome screen first.
  if (isRestoring) {
    return (
      <View style={{ flex: 1, justifyContent: "center", backgroundColor: COLORS.background }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#ffffff" },
        headerTintColor: "#1e3a8a",
        headerTitleStyle: { fontWeight: "bold" },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ title: "Log in" }} />
      <Stack.Screen name="signup" options={{ title: "Create account" }} />
      {/* These routes do not exist for a logged-out user; logging out returns to Welcome. */}
      <Stack.Protected guard={isLoggedIn}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="application/[id]" options={{ title: "Application" }} />
        <Stack.Screen name="application/form" options={{ title: "Application" }} />
      </Stack.Protected>
    </Stack>
  );
}
