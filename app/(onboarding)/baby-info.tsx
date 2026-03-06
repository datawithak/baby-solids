import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ImageBackground,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useBabyStore } from '../../src/store/baby-store';
import { FeedingApproach } from '../../src/types';

const bgImage = require('../../assets/features2-bg.png');
const babySpoon = require('../../assets/baby-spoon.png');
const babyCucumber = require('../../assets/baby-cucumber.png');

type Gender = 'male' | 'female' | null;

export default function BabyInfoScreen() {
  const router = useRouter();
  const createBaby = useBabyStore((s) => s.createBaby);
  const updateFeedingApproach = useBabyStore((s) => s.updateFeedingApproach);

  const [gender, setGender] = useState<Gender>(null);
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [feedingApproach, setFeedingApproach] = useState<FeedingApproach | null>(null);
  const [error, setError] = useState('');

  const [genderOpen, setGenderOpen] = useState(false);
  const [feedingOpen, setFeedingOpen] = useState(false);

  const babyImage = gender === 'male' ? babySpoon : gender === 'female' ? babyCucumber : null;

  const parseDob = () => {
    const parts = dob.split('/');
    if (parts.length !== 3) return null;
    const [dd, mm, yyyy] = parts;
    if (!dd || !mm || !yyyy || yyyy.length !== 4) return null;
    const d = parseInt(dd, 10);
    const m = parseInt(mm, 10);
    const y = parseInt(yyyy, 10);
    if (isNaN(d) || isNaN(m) || isNaN(y)) return null;
    if (m < 1 || m > 12 || d < 1 || d > 31) return null;
    const date = new Date(y, m - 1, d);
    if (date > new Date()) return null;
    return `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}`;
  };

  const canProceed = name.trim().length > 0 && parseDob() !== null && feedingApproach !== null;

  const handleNext = async () => {
    if (!name.trim()) {
      setError("Please enter your baby's name");
      return;
    }
    const dateStr = parseDob();
    if (!dateStr) {
      setError('Please enter a valid date (DD/MM/YYYY)');
      return;
    }
    if (!feedingApproach) {
      setError('Please select a meal preference');
      return;
    }

    await createBaby(name.trim(), dateStr);
    await updateFeedingApproach(feedingApproach);
    router.push('/(onboarding)/dietary');
  };

  const formatDobInput = (text: string) => {
    const digits = text.replace(/[^0-9]/g, '');
    let formatted = '';
    if (digits.length > 0) formatted = digits.substring(0, 2);
    if (digits.length > 2) formatted += '/' + digits.substring(2, 4);
    if (digits.length > 4) formatted += '/' + digits.substring(4, 8);
    setDob(formatted);
    setError('');
  };

  return (
    <ImageBackground source={bgImage} style={styles.container} resizeMode="cover">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} hitSlop={16}>
            <Text style={styles.arrow}>←</Text>
          </Pressable>
          <Pressable
            onPress={handleNext}
            hitSlop={16}
            disabled={!canProceed}
          >
            <Text style={[styles.arrow, !canProceed && { opacity: 0.3 }]}>→</Text>
          </Pressable>
        </View>

        {/* Upper area — baby image */}
        <View style={styles.upperArea}>
          {babyImage ? (
            <Image source={babyImage} style={styles.babyImage} resizeMode="contain" />
          ) : (
            <View style={styles.emptyPhoto}>
              <Text style={styles.emptyPhotoText}>?</Text>
            </View>
          )}
        </View>

        {/* Bottom sheet */}
        <View style={styles.sheet}>
          <ScrollView
            contentContainerStyle={styles.sheetContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Gender */}
            <Text style={styles.label}>Gender</Text>
            <Pressable
              style={styles.selector}
              onPress={() => { setGenderOpen(!genderOpen); setFeedingOpen(false); }}
            >
              <Text style={[styles.selectorText, !gender && styles.placeholder]}>
                {gender === 'male' ? 'Male' : gender === 'female' ? 'Female' : 'Select gender'}
              </Text>
              <Text style={styles.dropArrow}>{genderOpen ? '▲' : '▼'}</Text>
            </Pressable>
            {genderOpen && (
              <View style={styles.optionsList}>
                <Pressable
                  style={[styles.option, gender === 'male' && styles.optionSelected]}
                  onPress={() => { setGender('male'); setGenderOpen(false); setError(''); }}
                >
                  <Text style={styles.optionText}>Male</Text>
                </Pressable>
                <Pressable
                  style={[styles.option, gender === 'female' && styles.optionSelected]}
                  onPress={() => { setGender('female'); setGenderOpen(false); setError(''); }}
                >
                  <Text style={styles.optionText}>Female</Text>
                </Pressable>
              </View>
            )}

            {/* Name */}
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={(t) => { setName(t); setError(''); }}
              placeholder="Baby's name"
              placeholderTextColor="#A89585"
            />

            {/* DOB */}
            <Text style={styles.label}>Date of Birth</Text>
            <TextInput
              style={styles.input}
              value={dob}
              onChangeText={formatDobInput}
              placeholder="DD/MM/YYYY"
              placeholderTextColor="#A89585"
              keyboardType="number-pad"
              maxLength={10}
            />

            {/* Meal Preference */}
            <Text style={styles.label}>Meal Preference</Text>
            <Pressable
              style={styles.selector}
              onPress={() => { setFeedingOpen(!feedingOpen); setGenderOpen(false); }}
            >
              <Text style={[styles.selectorText, !feedingApproach && styles.placeholder]}>
                {feedingApproach === 'BLW' ? 'Baby-Led Weaning' : feedingApproach === 'PUREE' ? 'Purees' : feedingApproach === 'MIXED' ? 'Both' : 'Select preference'}
              </Text>
              <Text style={styles.dropArrow}>{feedingOpen ? '▲' : '▼'}</Text>
            </Pressable>
            {feedingOpen && (
              <View style={styles.optionsList}>
                <Pressable
                  style={[styles.option, feedingApproach === 'BLW' && styles.optionSelected]}
                  onPress={() => { setFeedingApproach('BLW'); setFeedingOpen(false); setError(''); }}
                >
                  <Text style={styles.optionText}>Baby-Led Weaning</Text>
                </Pressable>
                <Pressable
                  style={[styles.option, feedingApproach === 'PUREE' && styles.optionSelected]}
                  onPress={() => { setFeedingApproach('PUREE'); setFeedingOpen(false); setError(''); }}
                >
                  <Text style={styles.optionText}>Purees</Text>
                </Pressable>
                <Pressable
                  style={[styles.option, feedingApproach === 'MIXED' && styles.optionSelected]}
                  onPress={() => { setFeedingApproach('MIXED'); setFeedingOpen(false); setError(''); }}
                >
                  <Text style={styles.optionText}>Both</Text>
                </Pressable>
              </View>
            )}

            {error ? <Text style={styles.error}>{error}</Text> : null}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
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
  upperArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  babyImage: {
    width: '80%',
    height: '100%',
    maxWidth: 450,
    maxHeight: 450,
  },
  emptyPhoto: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  emptyPhotoText: {
    fontSize: 48,
    color: '#D4956A',
    fontFamily: 'CormorantGaramond_600SemiBold',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '55%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
  sheetContent: {
    padding: 28,
    paddingBottom: 40,
  },
  label: {
    fontSize: 16,
    fontFamily: 'CormorantGaramond_600SemiBold',
    color: '#1A1A1A',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#FAF7F2',
    borderRadius: 14,
    padding: 14,
    fontSize: 16,
    color: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#E8DFD4',
  },
  selector: {
    backgroundColor: '#FAF7F2',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8DFD4',
  },
  selectorText: {
    fontSize: 16,
    color: '#1A1A1A',
  },
  placeholder: {
    color: '#A89585',
  },
  dropArrow: {
    fontSize: 10,
    color: '#A89585',
  },
  optionsList: {
    backgroundColor: '#FAF7F2',
    borderRadius: 14,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#E8DFD4',
    overflow: 'hidden',
  },
  option: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E8DFD4',
  },
  optionSelected: {
    backgroundColor: '#F9E8D9',
  },
  optionText: {
    fontSize: 16,
    color: '#1A1A1A',
  },
  error: {
    fontSize: 14,
    color: '#C4645A',
    fontWeight: '600',
    marginTop: 12,
  },
});
