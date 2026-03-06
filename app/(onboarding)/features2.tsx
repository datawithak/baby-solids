import { View, Text, StyleSheet, ImageBackground, Pressable } from 'react-native';
import { useRouter } from 'expo-router';

const features2Bg = require('../../assets/features2-bg.png');

export default function Features2Screen() {
  const router = useRouter();

  return (
    <ImageBackground source={features2Bg} style={styles.container} resizeMode="cover">
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} hitSlop={16}>
          <Text style={styles.arrow}>←</Text>
        </Pressable>
        <Pressable onPress={() => router.push('/(onboarding)/baby-info')} hitSlop={16}>
          <Text style={styles.arrow}>→</Text>
        </Pressable>
      </View>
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
    zIndex: 10,
  },
  arrow: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1A1A',
  },
});
