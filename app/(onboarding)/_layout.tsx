import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#FAF7F2' },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="intro" />
      <Stack.Screen name="features" />
      <Stack.Screen name="features2" />
      <Stack.Screen name="baby-info" />
      <Stack.Screen name="dietary" />
      <Stack.Screen name="pantry-setup" />
    </Stack>
  );
}
