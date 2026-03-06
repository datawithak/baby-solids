import { useEffect, useState, useRef } from 'react';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFoodStore } from '../src/store/food-store';
import { useBabyStore } from '../src/store/baby-store';
import { Colors } from '../src/constants/colors';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import * as Notifications from 'expo-notifications';
import { initializeNotifications } from '../src/services/notifications';
import { useFonts } from 'expo-font';
import {
  CormorantGaramond_300Light,
  CormorantGaramond_400Regular,
  CormorantGaramond_600SemiBold,
} from '@expo-google-fonts/cormorant-garamond';

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const loadFoods = useFoodStore((s) => s.loadFoods);
  const loadBaby = useBabyStore((s) => s.loadBaby);
  const onboardingComplete = useBabyStore((s) => s.onboardingComplete);
  const isLoaded = useBabyStore((s) => s.isLoaded);
  const router = useRouter();
  const notificationResponseListener = useRef<Notifications.EventSubscription | null>(null);

  const [fontsLoaded] = useFonts({
    CormorantGaramond_300Light,
    CormorantGaramond_400Regular,
    CormorantGaramond_600SemiBold,
  });

  useEffect(() => {
    async function init() {
      loadFoods();
      await loadBaby();
      setReady(true);
    }
    init();
  }, []);

  useEffect(() => {
    if (onboardingComplete) {
      initializeNotifications();
    }
  }, [onboardingComplete]);

  useEffect(() => {
    notificationResponseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        const screen = response.notification.request.content.data?.screen;
        if (screen && typeof screen === 'string') {
          router.push(screen as any);
        }
      });

    return () => {
      notificationResponseListener.current?.remove();
    };
  }, []);

  if (!ready || !isLoaded || !fontsLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.amber} />
        <StatusBar style="dark" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          headerStyle: { backgroundColor: Colors.cream },
          headerTintColor: Colors.charcoal,
          contentStyle: { backgroundColor: Colors.cream },
        }}
      >
        {!onboardingComplete ? (
          <Stack.Screen
            name="(onboarding)"
            options={{ headerShown: false }}
          />
        ) : (
          <>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="food/[id]"
              options={{ headerShown: true, title: 'Food Details' }}
            />
            <Stack.Screen
              name="allergens"
              options={{ headerShown: true, title: 'Allergen Tracker' }}
            />
            <Stack.Screen
              name="pantry-refresh"
              options={{ headerShown: true, title: 'Weekly Pantry Check-in', presentation: 'modal' }}
            />
            <Stack.Screen
              name="settings"
              options={{ headerShown: true, title: 'Settings' }}
            />
          </>
        )}
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.cream,
  },
});
