import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { Session } from "../types/user";

// Only the login session is kept on the device, so the user stays logged in after a restart.
// Applications are never stored here: they always come from the API.
// SecureStore uses the Keychain / Keystore. It does not exist on web, which is for development.
const KEY = "interntrack.session";
const isWeb = Platform.OS === "web";

export async function loadSession(): Promise<Session | null> {
  const raw = isWeb ? await AsyncStorage.getItem(KEY) : await SecureStore.getItemAsync(KEY);
  return raw ? (JSON.parse(raw) as Session) : null;
}

export async function saveSession(session: Session): Promise<void> {
  const raw = JSON.stringify(session);
  await (isWeb ? AsyncStorage.setItem(KEY, raw) : SecureStore.setItemAsync(KEY, raw));
}

export async function clearSession(): Promise<void> {
  await (isWeb ? AsyncStorage.removeItem(KEY) : SecureStore.deleteItemAsync(KEY));
}
