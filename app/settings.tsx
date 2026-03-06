import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, Alert, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../src/constants/colors';
import { useBabyStore } from '../src/store/baby-store';
import { getAgeDisplay, FeedingApproach } from '../src/types';
import { TOP_ALLERGENS } from '../src/constants/allergens';

const babyPeek = require('../assets/baby-peek.png');

export default function SettingsScreen() {
  const router = useRouter();
  const baby = useBabyStore((s) => s.baby);
  const updateFeedingApproach = useBabyStore((s) => s.updateFeedingApproach);
  const updateAllergies = useBabyStore((s) => s.updateAllergies);

  if (!baby) {
    return (
      <View style={styles.container}>
        <Text style={styles.empty}>No baby profile found</Text>
      </View>
    );
  }

  const handleApproachChange = () => {
    const options: { label: string; value: FeedingApproach }[] = [
      { label: 'Baby-Led Weaning (BLW)', value: 'BLW' },
      { label: 'Traditional (Purees)', value: 'PUREE' },
      { label: 'Mixed Approach', value: 'MIXED' },
    ];

    Alert.alert(
      'Feeding Approach',
      'Select your preferred approach',
      [
        ...options.map((opt) => ({
          text: `${opt.label}${baby.feedingApproach === opt.value ? ' (current)' : ''}`,
          onPress: () => updateFeedingApproach(opt.value),
        })),
        { text: 'Cancel', style: 'cancel' as const },
      ]
    );
  };

  const handleToggleAllergy = (allergenType: string) => {
    const current = new Set(baby.allergies);
    if (current.has(allergenType)) {
      current.delete(allergenType);
    } else {
      current.add(allergenType);
    }
    updateAllergies(Array.from(current));
  };

  const approachLabel: Record<FeedingApproach, string> = {
    BLW: 'Baby-Led Weaning',
    PUREE: 'Traditional (Purees)',
    MIXED: 'Mixed Approach',
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Mascot Header */}
      <View style={styles.mascotWrap}>
        <View style={styles.mascotGlow} />
        <Image source={babyPeek} style={styles.mascot} resizeMode="contain" />
      </View>

      {/* Baby Profile */}
      <Text style={styles.sectionTitle}>BABY PROFILE</Text>
      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.label}>Name</Text>
          <Text style={styles.value}>{baby.name}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={styles.label}>Birth Date</Text>
          <Text style={styles.value}>{baby.birthDate}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={styles.label}>Age</Text>
          <Text style={styles.value}>{getAgeDisplay(baby.birthDate)}</Text>
        </View>
      </View>

      {/* Feeding Approach */}
      <Text style={styles.sectionTitle}>FEEDING APPROACH</Text>
      <Pressable style={styles.card} onPress={handleApproachChange}>
        <View style={styles.row}>
          <Text style={styles.label}>Current approach</Text>
          <Text style={styles.valueAction}>{approachLabel[baby.feedingApproach]}</Text>
        </View>
      </Pressable>

      {/* Allergies */}
      <Text style={styles.sectionTitle}>KNOWN ALLERGIES</Text>
      <View style={styles.card}>
        {TOP_ALLERGENS.map((allergen, i) => {
          const isAllergic = baby.allergies.includes(allergen.type);
          return (
            <View key={allergen.type}>
              {i > 0 && <View style={styles.divider} />}
              <Pressable
                style={styles.allergyRow}
                onPress={() => handleToggleAllergy(allergen.type)}
              >
                <View style={styles.allergyInfo}>
                  <Text style={styles.allergyEmoji}>{allergen.emoji}</Text>
                  <Text style={styles.label}>{allergen.label}</Text>
                </View>
                <View style={[styles.toggle, isAllergic && styles.toggleOn]}>
                  <Text style={[styles.toggleText, isAllergic && styles.toggleTextOn]}>
                    {isAllergic ? 'YES' : 'NO'}
                  </Text>
                </View>
              </Pressable>
            </View>
          );
        })}
      </View>

      {/* Quick Links */}
      <Text style={styles.sectionTitle}>QUICK LINKS</Text>
      <Pressable style={styles.linkCard} onPress={() => router.push('/allergens')}>
        <Text style={styles.linkText}>Allergen Tracker</Text>
        <Text style={styles.linkArrow}>&#8250;</Text>
      </Pressable>
      <Pressable style={styles.linkCard} onPress={() => router.push('/pantry-refresh')}>
        <Text style={styles.linkText}>Refresh Pantry</Text>
        <Text style={styles.linkArrow}>&#8250;</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.cream,
  },
  content: {
    padding: 20,
    paddingBottom: 48,
  },
  mascotWrap: {
    alignItems: 'center',
    marginBottom: 8,
    position: 'relative',
  },
  mascotGlow: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.glowAmber,
    top: 10,
    left: '42%',
  },
  mascot: {
    width: 90,
    height: 90,
  },
  empty: {
    textAlign: 'center',
    color: Colors.muted,
    marginTop: 40,
    fontSize: 15,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.amber,
    letterSpacing: 1.5,
    marginTop: 24,
    marginBottom: 10,
    marginLeft: 4,
  },
  card: {
    backgroundColor: Colors.cream,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    shadowColor: Colors.neuDark,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  label: {
    fontSize: 15,
    color: Colors.charcoal,
    fontWeight: '500',
  },
  value: {
    fontSize: 15,
    color: Colors.brown,
    fontWeight: '600',
  },
  valueAction: {
    fontSize: 15,
    color: Colors.amber,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 12,
  },
  allergyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  allergyInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  allergyEmoji: {
    fontSize: 18,
  },
  toggle: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 24,
    backgroundColor: Colors.sand,
  },
  toggleOn: {
    backgroundColor: Colors.magenta,
  },
  toggleText: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.brown,
    letterSpacing: 0.5,
  },
  toggleTextOn: {
    color: Colors.white,
  },
  linkCard: {
    backgroundColor: Colors.charcoal,
    borderRadius: 20,
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  linkText: {
    fontSize: 15,
    color: Colors.white,
    fontWeight: '700',
  },
  linkArrow: {
    fontSize: 20,
    color: Colors.amber,
  },
});
