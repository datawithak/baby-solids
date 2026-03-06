import { View, Text, StyleSheet, ImageBackground, Pressable } from 'react-native';
import { useRouter } from 'expo-router';

const featuresBg = require('../../assets/features-bg.png');

export default function FeaturesScreen() {
  const router = useRouter();

  return (
    <ImageBackground source={featuresBg} style={styles.container} resizeMode="cover">
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} hitSlop={16}>
          <Text style={styles.arrow}>←</Text>
        </Pressable>
        <Pressable onPress={() => router.push('/(onboarding)/features2')} hitSlop={16}>
          <Text style={styles.arrow}>→</Text>
        </Pressable>
      </View>
      <Text style={styles.title}>{"Little Bites,\nBig Confidence"}</Text>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9E8D9',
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
  title: {
    fontSize: 34,
    fontFamily: 'CormorantGaramond_600SemiBold',
    color: '#1A1A1A',
    textAlign: 'center',
    marginTop: 8,
  },
});
