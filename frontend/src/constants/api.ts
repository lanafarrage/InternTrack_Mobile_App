import Constants from "expo-constants";

// In development Expo knows the address of the computer it runs on ("192.168.1.5:8081").
// The API runs on the same computer, so a phone can reach it at that address too.
const devHost = Constants.expoConfig?.hostUri?.split(":")[0] ?? "localhost";

export const API_URL = process.env.EXPO_PUBLIC_API_URL || `http://${devHost}:4000/api`;
