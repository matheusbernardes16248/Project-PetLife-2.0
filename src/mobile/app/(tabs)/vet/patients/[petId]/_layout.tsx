import { Stack } from "expo-router";

export default function VetPatientStackLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="diary/patient-diary" />
    </Stack>
  );
}
