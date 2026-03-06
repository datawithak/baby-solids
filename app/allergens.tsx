import { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, Alert } from 'react-native';
import { Colors } from '../src/constants/colors';
import { useBabyStore } from '../src/store/baby-store';
import { useAllergenStore } from '../src/store/allergen-store';
import { TOP_ALLERGENS } from '../src/constants/allergens';
import { AllergenLog, AllergenStatus, AllergenType, needsExposure } from '../src/types';

const statusColor: Record<AllergenStatus, string> = {
  NOT_STARTED: Colors.muted,
  INTRODUCED: Colors.amber,
  PASSED: Colors.success,
  REACTION: Colors.magenta,
};

const statusLabel: Record<AllergenStatus, string> = {
  NOT_STARTED: 'Not started',
  INTRODUCED: 'Introduced',
  PASSED: 'Passed',
  REACTION: 'Reaction',
};

export default function AllergensScreen() {
  const baby = useBabyStore((s) => s.baby);
  const logs = useAllergenStore((s) => s.logs);
  const loadLogs = useAllergenStore((s) => s.loadAllergenLogs);
  const introduceAllergen = useAllergenStore((s) => s.introduceAllergen);
  const logExposure = useAllergenStore((s) => s.logExposure);
  const markPassed = useAllergenStore((s) => s.markPassed);
  const markReaction = useAllergenStore((s) => s.markReaction);

  useEffect(() => {
    if (baby) loadLogs(baby.id);
  }, [baby?.id]);

  const getLog = (type: AllergenType): AllergenLog | undefined =>
    logs.find((l) => l.allergenType === type);

  const handleAction = (type: AllergenType, log: AllergenLog | undefined) => {
    if (!baby) return;

    if (!log || log.status === 'NOT_STARTED') {
      Alert.alert(
        'Introduce allergen?',
        `Mark ${type} as introduced today?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Yes', onPress: () => introduceAllergen(baby.id, type) },
        ]
      );
      return;
    }

    if (log.status === 'INTRODUCED') {
      Alert.alert(
        `${type} - What happened?`,
        `Exposure #${log.exposureCount + 1}`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Log exposure', onPress: () => logExposure(baby.id, type) },
          { text: 'Mark passed', style: 'default', onPress: () => markPassed(baby.id, type) },
          {
            text: 'Had reaction',
            style: 'destructive',
            onPress: () => {
              Alert.prompt?.(
                'Reaction notes',
                'Describe the reaction',
                (notes: string) => markReaction(baby.id, type, notes),
              ) ?? markReaction(baby.id, type, 'Reaction observed');
            },
          },
        ]
      );
    }
  };

  const renderAllergen = ({ item }: { item: typeof TOP_ALLERGENS[0] }) => {
    const log = getLog(item.type);
    const status = log?.status ?? 'NOT_STARTED';
    const exposureNeeded = log ? needsExposure(log) : false;

    return (
      <Pressable
        style={styles.card}
        onPress={() => handleAction(item.type, log)}
      >
        <View style={styles.cardTop}>
          <View style={styles.cardLeft}>
            <Text style={styles.emoji}>{item.emoji}</Text>
            <View>
              <Text style={styles.name}>{item.label}</Text>
              <View style={[styles.statusBadge, { backgroundColor: statusColor[status] + '22' }]}>
                <View style={[styles.statusDot, { backgroundColor: statusColor[status] }]} />
                <Text style={[styles.statusText, { color: statusColor[status] }]}>
                  {statusLabel[status]}
                </Text>
              </View>
            </View>
          </View>

          {status === 'NOT_STARTED' && (
            <Text style={styles.actionHint}>TAP</Text>
          )}
          {status === 'INTRODUCED' && (
            <Text style={styles.actionHint}>OPTIONS</Text>
          )}
        </View>

        {log && status !== 'NOT_STARTED' && (
          <View style={styles.details}>
            <Text style={styles.detail}>
              Exposures: {log.exposureCount}
            </Text>
            {log.firstIntroducedDate && (
              <Text style={styles.detail}>First: {log.firstIntroducedDate}</Text>
            )}
            {log.lastExposureDate && (
              <Text style={styles.detail}>Last: {log.lastExposureDate}</Text>
            )}
            {exposureNeeded && (
              <View style={styles.nudgeBanner}>
                <Text style={styles.nudgeText}>
                  Re-exposure recommended (3+ days since last)
                </Text>
              </View>
            )}
            {log.reactionNotes ? (
              <Text style={styles.reactionNote}>{log.reactionNotes}</Text>
            ) : null}
          </View>
        )}
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>
        Track allergen introductions. Tap to update status.
      </Text>

      <FlatList
        data={TOP_ALLERGENS}
        renderItem={renderAllergen}
        keyExtractor={(item) => item.type}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.cream,
  },
  header: {
    fontSize: 15,
    color: Colors.brown,
    lineHeight: 22,
    paddingHorizontal: 20,
    paddingVertical: 14,
    fontWeight: '500',
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 28,
    gap: 12,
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
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  emoji: {
    fontSize: 28,
  },
  name: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.charcoal,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  actionHint: {
    fontSize: 11,
    color: Colors.amber,
    fontWeight: '800',
    letterSpacing: 1,
  },
  details: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: 4,
  },
  detail: {
    fontSize: 13,
    color: Colors.brown,
    fontWeight: '500',
  },
  nudgeBanner: {
    backgroundColor: Colors.magenta,
    padding: 10,
    borderRadius: 12,
    marginTop: 8,
  },
  nudgeText: {
    fontSize: 12,
    color: Colors.white,
    fontWeight: '700',
  },
  reactionNote: {
    fontSize: 13,
    color: Colors.magenta,
    marginTop: 4,
    fontWeight: '600',
    fontStyle: 'italic',
  },
});
