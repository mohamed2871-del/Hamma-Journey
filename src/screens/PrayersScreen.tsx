import { useMemo, useState } from 'react';

import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, TextInput, View, type DimensionValue } from 'react-native';

import { ScreenScaffold } from '../components/ScreenScaffold';
import { useFinance, type PrayerDay, type PrayerName } from '../constants/currency';
import { colors } from '../theme/colors';

function shiftMonth(monthKey: string, offset: number) {
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(year, month - 1 + offset, 1);

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function getCompletion(day: PrayerDay | undefined, prayerNames: PrayerName[]) {
  if (!day) {
    return 0;
  }

  const completed = prayerNames.filter((prayer) => day.prayers[prayer]).length;

  return Math.round((completed / prayerNames.length) * 100);
}

export function PrayersScreen() {
  const {
    createPrayerDay,
    currentMonthKey,
    formatDateLabel,
    formatMonthLabel,
    getPrayerDayForDate,
    getPrayerDaysForMonth,
    prayerNames,
    today,
    togglePrayer,
  } = useFinance();
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedMonthKey, setSelectedMonthKey] = useState(currentMonthKey);
  const selectedDay = getPrayerDayForDate(selectedDate);
  const monthDays = getPrayerDaysForMonth(selectedMonthKey);
  const dayCompletion = getCompletion(selectedDay, prayerNames);
  const dayWidth = `${dayCompletion}%` as DimensionValue;
  const monthCompletion = useMemo(() => {
    if (monthDays.length === 0) {
      return 0;
    }

    const checked = monthDays.reduce(
      (total, day) => total + prayerNames.filter((prayer) => day.prayers[prayer]).length,
      0,
    );

    return Math.round((checked / (monthDays.length * prayerNames.length)) * 100);
  }, [monthDays, prayerNames]);
  const monthWidth = `${monthCompletion}%` as DimensionValue;

  return (
    <ScreenScaffold subtitle="Suivez vos prières jour par jour." title="Prières">
      <View style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.heroLabel}>Progression du jour</Text>
            <Text style={styles.heroAmount}>{dayCompletion}%</Text>
          </View>
          <View style={styles.heroIcon}>
            <Ionicons color={colors.gold} name="moon-outline" size={27} />
          </View>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: dayWidth }]} />
        </View>
        <Text style={styles.heroCopy}>
          {selectedDay ? `${formatDateLabel(selectedDate)} - ${dayCompletion}% complété.` : 'Ajoutez une journée pour commencer le suivi.'}
        </Text>
      </View>

      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.cardTitle}>Journée</Text>
            <Text style={styles.cardMeta}>Ajoutez une date puis cochez les prières terminées.</Text>
          </View>
          <Pressable onPress={() => createPrayerDay(selectedDate)} style={styles.iconButton}>
            <Ionicons color={colors.background} name="add" size={22} />
          </Pressable>
        </View>

        <TextInput
          autoCapitalize="none"
          maxLength={10}
          onChangeText={setSelectedDate}
          placeholder="AAAA-MM-JJ"
          placeholderTextColor={colors.mutedText}
          style={styles.textInput}
          value={selectedDate}
        />

        {selectedDay ? (
          <View style={styles.prayerList}>
            {prayerNames.map((prayer) => {
              const isChecked = selectedDay.prayers[prayer];

              return (
                <Pressable
                  key={prayer}
                  onPress={() => togglePrayer(selectedDate, prayer)}
                  style={[styles.prayerRow, isChecked && styles.prayerRowChecked]}
                >
                  <View style={[styles.checkBox, isChecked && styles.checkBoxChecked]}>
                    {isChecked ? (
                      <Ionicons color={colors.background} name="checkmark" size={16} />
                    ) : null}
                  </View>
                  <Text style={styles.prayerName}>{prayer}</Text>
                  <Text style={isChecked ? styles.successText : styles.mutedText}>
                    {isChecked ? 'Fait' : 'À faire'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons color={colors.primary} name="add-circle-outline" size={28} />
            <Text style={styles.emptyTitle}>Aucune journée ajoutée</Text>
            <Text style={styles.emptyText}>Appuyez sur + pour créer cette journée.</Text>
          </View>
        )}
      </View>

      <View style={styles.card}>
        <View style={styles.monthControls}>
          <Pressable
            onPress={() => setSelectedMonthKey((monthKey) => shiftMonth(monthKey, -1))}
            style={styles.monthButton}
          >
            <Ionicons color={colors.text} name="chevron-back" size={18} />
          </Pressable>
          <View style={styles.monthPill}>
            <Text style={styles.monthText}>{formatMonthLabel(selectedMonthKey)}</Text>
          </View>
          <Pressable
            onPress={() => setSelectedMonthKey((monthKey) => shiftMonth(monthKey, 1))}
            style={styles.monthButton}
          >
            <Ionicons color={colors.text} name="chevron-forward" size={18} />
          </Pressable>
        </View>

        <Text style={styles.cardTitle}>Progression mensuelle</Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: monthWidth }]} />
        </View>
        <Text style={styles.cardMeta}>
          {monthCompletion}% sur {monthDays.length} journées ajoutées.
        </Text>

        {monthDays.length > 0 ? (
          <View style={styles.historyList}>
            {monthDays.map((day) => {
              const completion = getCompletion(day, prayerNames);

              return (
                <View key={day.id} style={styles.historyRow}>
                  <View style={styles.historyIcon}>
                    <Ionicons color={colors.gold} name="calendar-outline" size={18} />
                  </View>
                  <View style={styles.historyDetails}>
                    <Text style={styles.historyTitle}>{formatDateLabel(day.date)}</Text>
                    <Text style={styles.historyMeta}>
                      {prayerNames.filter((prayer) => day.prayers[prayer]).length}/5 prières
                    </Text>
                  </View>
                  <Text style={styles.primaryText}>{completion}%</Text>
                </View>
              );
            })}
          </View>
        ) : (
          <Text style={styles.emptyText}>Aucune prière suivie pour ce mois.</Text>
        )}
      </View>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: colors.glassStrong,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    elevation: 22,
    marginBottom: 16,
    padding: 20,
    shadowColor: colors.shadow,
    shadowOffset: {
      height: 16,
      width: 0,
    },
    shadowOpacity: 0.42,
    shadowRadius: 26,
  },
  heroTop: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  heroLabel: {
    color: colors.secondaryText,
    fontSize: 13,
    fontWeight: '800',
  },
  heroAmount: {
    color: colors.text,
    fontSize: 38,
    fontWeight: '900',
    marginTop: 5,
  },
  heroIcon: {
    alignItems: 'center',
    backgroundColor: colors.goldMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    height: 58,
    justifyContent: 'center',
    width: 58,
  },
  heroCopy: {
    color: colors.secondaryText,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 12,
  },
  card: {
    backgroundColor: colors.glass,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 16,
    padding: 18,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  cardMeta: {
    color: colors.secondaryText,
    fontSize: 12,
    fontWeight: '800',
    lineHeight: 18,
    marginTop: 8,
  },
  iconButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 8,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  textInput: {
    backgroundColor: colors.input,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  prayerList: {
    gap: 10,
    marginTop: 14,
  },
  prayerRow: {
    alignItems: 'center',
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    padding: 12,
  },
  prayerRowChecked: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.primary,
  },
  checkBox: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    height: 34,
    justifyContent: 'center',
    marginRight: 12,
    width: 34,
  },
  checkBoxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  prayerName: {
    color: colors.text,
    flex: 1,
    fontSize: 15,
    fontWeight: '900',
  },
  monthControls: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  monthButton: {
    alignItems: 'center',
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  monthPill: {
    alignItems: 'center',
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    height: 42,
    justifyContent: 'center',
  },
  monthText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
  },
  progressTrack: {
    backgroundColor: colors.cardMuted,
    borderRadius: 8,
    height: 10,
    overflow: 'hidden',
  },
  progressFill: {
    backgroundColor: colors.gold,
    borderRadius: 8,
    height: '100%',
  },
  historyList: {
    gap: 12,
    marginTop: 16,
  },
  historyRow: {
    alignItems: 'center',
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    padding: 12,
  },
  historyIcon: {
    alignItems: 'center',
    backgroundColor: colors.goldMuted,
    borderRadius: 8,
    height: 40,
    justifyContent: 'center',
    marginRight: 12,
    width: 40,
  },
  historyDetails: {
    flex: 1,
  },
  historyTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
  historyMeta: {
    color: colors.secondaryText,
    fontSize: 12,
    marginTop: 4,
  },
  emptyState: {
    alignItems: 'center',
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    marginTop: 14,
    padding: 22,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '900',
    marginTop: 10,
  },
  emptyText: {
    color: colors.secondaryText,
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 20,
    marginTop: 8,
    textAlign: 'center',
  },
  successText: {
    color: colors.success,
    fontSize: 13,
    fontWeight: '900',
  },
  mutedText: {
    color: colors.secondaryText,
    fontSize: 13,
    fontWeight: '900',
  },
  primaryText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '900',
  },
});
