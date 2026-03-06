import { View, Text, StyleSheet, ImageBackground, Pressable } from 'react-native';
import { useRouter } from 'expo-router';

const introBg = require('../../assets/intro-bg.jpg');

export default function IntroScreen() {
  const router = useRouter();

  return (
    <ImageBackground source={introBg} style={styles.container} resizeMode="cover">
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} hitSlop={16}>
          <Text style={styles.arrow}>←</Text>
        </Pressable>
        <Pressable onPress={() => router.push('/(onboarding)/features')} hitSlop={16}>
          <Text style={styles.arrow}>→</Text>
        </Pressable>
      </View>

      <View style={styles.content}>
        <Text style={styles.tagline}>
          Raising a foodie{'\n'}shouldn't feel like{'\n'}a full-time job.
        </Text>
      </View>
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
  arrow: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  content: {
    paddingTop: 40,
    paddingHorizontal: 36,
  },
  tagline: {
    fontSize: 32,
    fontFamily: 'CormorantGaramond_400Regular',
    color: '#1A1A1A',
    textAlign: 'left',
    lineHeight: 44,
  },
});
