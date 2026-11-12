import { Stack } from 'expo-router';

export default function TutorStackLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="profile" />
      
      <Stack.Screen name="tutor-pets" />
      <Stack.Screen name="pets/add-pet" />
      <Stack.Screen name="pets/[petId]/index" />
      <Stack.Screen name="pets/[petId]/share-profile" />
    </Stack>
  );
}
