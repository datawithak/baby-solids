import { View, Text, StyleSheet, ImageBackground, Pressable } from 'react-native';
import { useRouter } from 'expo-router';

const landingBg = require('../../assets/landing-bg.jpg');

export default function LandingScreen() {
  const router = useRouter();

  return (
    <ImageBackground source={landingBg} style={styles.container} resizeMode="cover">
      <View style={styles.topBar}>
        <View style={{ width: 28 }} />
        <Pressable onPress={() => router.push('/(onboarding)/intro')} hitSlop={16}>
          <Text style={styles.arrow}>→</Text>
        </Pressable>
      </View>
      <Text style={styles.title}>Baby Solids</Text>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 34,
    fontFamily: 'CormorantGaramond_600SemiBold',
    color: '#1A1A1A',
    textAlign: 'center',
    marginTop: 8,
  },
  arrow: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1A1A',
  },
});
