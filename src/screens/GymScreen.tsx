import { useEffect, useMemo, useState } from 'react';

import { Ionicons } from '@expo/vector-icons';
import { Alert, Pressable, StyleSheet, Text, TextInput, View, type DimensionValue } from 'react-native';

import { ScreenScaffold } from '../components/ScreenScaffold';
import { useFinance, type GymEntry } from '../constants/currency';
import { colors } from '../theme/colors';

type MacroKey = 'protein' | 'carbs' | 'fat';

const macroLabels: Record<MacroKey, string> = {
  carbs: 'Glucides du jour',
  fat: 'Lipides du jour',
  protein: 'Protéines du jour',
};

const macroShortLabels: Record<MacroKey, string> = {
  carbs: 'Glucides',
  fat: 'Lipides',
  protein: 'Protéines',
};

function getMonthKey(date: string) {
  return date.slice(0, 7);
}

function shiftMonth(monthKey: string, offset: number) {
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(year, month - 1 + offset, 1);

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function getPercent(value: number, target: number) {
  if (!target || target <= 0) {
    return 0;
  }

  return Math.min(Math.round((value / target) * 100), 999);
}

function ProgressLine({
  label,
  percent,
  value,
}: {
  label: string;
  percent: number;
  value: string;
}) {
  const width = `${Math.min(percent, 100)}%` as DimensionValue;

  return (
    <View style={styles.progressLine}>
      <View style={styles.progressTop}>
        <Text style={styles.progressLabel}>{label}</Text>
        <Text style={styles.progressValue}>
          {value} ({percent}%)
        </Text>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width }]} />
      </View>
    </View>
  );
}

export function GymScreen() {
  const {
    addGymWeightEntry,
    currentMonthKey,
    deleteGymEntry,
    deleteGymWeightEntry,
    formatDateLabel,
    formatMonthLabel,
    getGymEntriesForMonth,
    getGymEntryForDate,
    getGymGoalForMonth,
    getGymWeightEntriesForMonth,
    gymEntries,
    gymWeightEntries,
    today,
    updateGymEntry,
    upsertGymEntry,
    upsertGymMonthlyGoal,
  } = useFinance();
  const [selectedMonthKey, setSelectedMonthKey] = useState(currentMonthKey);
  const [goalProtein, setGoalProtein] = useState('');
  const [goalCarbs, setGoalCarbs] = useState('');
  const [goalFat, setGoalFat] = useState('');
  const [entryDate, setEntryDate] = useState(today);
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [entryWeight, setEntryWeight] = useState('');
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [editingOriginalDate, setEditingOriginalDate] = useState<string | null>(null);
  const [showEntryForm, setShowEntryForm] = useState(false);
  const [weightDate, setWeightDate] = useState(today);
  const [weight, setWeight] = useState('');
  const [showWeightPrompt, setShowWeightPrompt] = useState(false);

  const monthGoal = getGymGoalForMonth(selectedMonthKey);
  const monthEntries = getGymEntriesForMonth(selectedMonthKey);
  const monthWeights = getGymWeightEntriesForMonth(selectedMonthKey);
  const todayGoal = getGymGoalForMonth(getMonthKey(today));
  const todayEntry = getGymEntryForDate(today);
  const todayPercents = todayGoal && todayEntry
    ? [
        getPercent(todayEntry.protein, todayGoal.proteinTarget),
        getPercent(todayEntry.carbs, todayGoal.carbsTarget),
        getPercent(todayEntry.fat, todayGoal.fatTarget),
      ]
    : [0, 0, 0];
  const todayAverage = Math.round(
    todayPercents.reduce((total, percent) => total + percent, 0) / todayPercents.length,
  );
  const nutritionAverage = useMemo(() => {
    if (!monthGoal || monthEntries.length === 0) {
      return {
        carbs: 0,
        fat: 0,
        protein: 0,
      };
    }

    const totals = monthEntries.reduce(
      (accumulator, entry) => ({
        carbs: accumulator.carbs + getPercent(entry.carbs, monthGoal.carbsTarget),
        fat: accumulator.fat + getPercent(entry.fat, monthGoal.fatTarget),
        protein: accumulator.protein + getPercent(entry.protein, monthGoal.proteinTarget),
      }),
      {
        carbs: 0,
        fat: 0,
        protein: 0,
      },
    );

    return {
      carbs: Math.round(totals.carbs / monthEntries.length),
      fat: Math.round(totals.fat / monthEntries.length),
      protein: Math.round(totals.protein / monthEntries.length),
    };
  }, [monthEntries, monthGoal]);
  const weightChartValues = [...monthWeights].sort((first, second) =>
    first.date.localeCompare(second.date),
  );
  const minWeight = Math.min(...weightChartValues.map((entry) => entry.weight), 0);
  const maxWeight = Math.max(...weightChartValues.map((entry) => entry.weight), 1);

  useEffect(() => {
    if (monthGoal) {
      setGoalProtein(String(monthGoal.proteinTarget));
      setGoalCarbs(String(monthGoal.carbsTarget));
      setGoalFat(String(monthGoal.fatTarget));
    } else {
      setGoalProtein('');
      setGoalCarbs('');
      setGoalFat('');
    }
  }, [monthGoal]);

  function handleSaveGoal() {
    const proteinTarget = Number(goalProtein.replace(',', '.'));
    const carbsTarget = Number(goalCarbs.replace(',', '.'));
    const fatTarget = Number(goalFat.replace(',', '.'));

    if (!proteinTarget || !carbsTarget || !fatTarget) {
      Alert.alert('Objectifs requis', 'Saisissez les trois objectifs journaliers.');
      return;
    }

    upsertGymMonthlyGoal({
      carbsTarget,
      fatTarget,
      monthKey: selectedMonthKey,
      proteinTarget,
    });
  }

  function resetEntryForm() {
    setEditingEntryId(null);
    setEditingOriginalDate(null);
    setEntryDate(today);
    setProtein('');
    setCarbs('');
    setFat('');
    setEntryWeight('');
    setShowEntryForm(false);
  }

  function startNewEntry() {
    setEditingEntryId(null);
    setEditingOriginalDate(null);
    setEntryDate(today);
    setProtein('');
    setCarbs('');
    setFat('');
    setEntryWeight('');
    setShowEntryForm(true);
  }

  function startEditEntry(entry: GymEntry) {
    const weightForEntry = gymWeightEntries.find((weightEntry) => weightEntry.date === entry.date);

    setEditingEntryId(entry.id);
    setEditingOriginalDate(entry.date);
    setEntryDate(entry.date);
    setProtein(String(entry.protein));
    setCarbs(String(entry.carbs));
    setFat(String(entry.fat));
    setEntryWeight(weightForEntry ? String(weightForEntry.weight) : '');
    setShowEntryForm(true);
  }

  function handleSaveEntry() {
    const cleanDate = entryDate.trim();
    const entryProtein = Number(protein.replace(',', '.'));
    const entryCarbs = Number(carbs.replace(',', '.'));
    const entryFat = Number(fat.replace(',', '.'));
    const cleanWeight = entryWeight.trim();
    const parsedEntryWeight = cleanWeight ? Number(cleanWeight.replace(',', '.')) : null;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
      Alert.alert('Date invalide', 'Utilisez le format AAAA-MM-JJ.');
      return;
    }

    if (entryProtein < 0 || entryCarbs < 0 || entryFat < 0 || Number.isNaN(entryProtein + entryCarbs + entryFat)) {
      Alert.alert('Valeurs invalides', 'Saisissez des valeurs valides en grammes.');
      return;
    }

    if (parsedEntryWeight !== null && (!parsedEntryWeight || parsedEntryWeight <= 0)) {
      Alert.alert('Poids invalide', 'Saisissez un poids positif en kg.');
      return;
    }

    const nextEntry = {
      carbs: entryCarbs,
      date: cleanDate,
      fat: entryFat,
      protein: entryProtein,
    };

    if (editingEntryId) {
      const previousDate = editingOriginalDate ?? cleanDate;
      const previousWeight = gymWeightEntries.find((entry) => entry.date === previousDate);

      updateGymEntry(editingEntryId, nextEntry);

      if (parsedEntryWeight !== null) {
        if (previousWeight && previousDate !== cleanDate) {
          deleteGymWeightEntry(previousWeight.id);
        }

        addGymWeightEntry({
          date: cleanDate,
          weight: parsedEntryWeight,
        });
      }

      resetEntryForm();
      return;
    }

    upsertGymEntry(nextEntry);

    if (parsedEntryWeight !== null) {
      addGymWeightEntry({
        date: cleanDate,
        weight: parsedEntryWeight,
      });
    }

    resetEntryForm();

    const nextUniqueDays = new Set([...gymEntries.map((entry) => entry.date), cleanDate]);

    if (nextUniqueDays.size > 0 && nextUniqueDays.size % 7 === 0) {
      const hasWeightForDate = gymWeightEntries.some((entry) => entry.date === cleanDate);

      if (!hasWeightForDate) {
        setWeightDate(cleanDate);
        setShowWeightPrompt(true);
        Alert.alert('Suivi du poids', 'Vous avez ajouté 7 jours. Ajoutez votre poids actuel.');
      }
    }
  }

  function confirmDeleteEntry(entry: GymEntry) {
    Alert.alert(
      'Supprimer la journée',
      'Cette journée nutrition sera supprimée. Les mesures de poids restent dans votre historique.',
      [
        {
          style: 'cancel',
          text: 'Annuler',
        },
        {
          onPress: () => {
            deleteGymEntry(entry.id);

            if (editingEntryId === entry.id) {
              resetEntryForm();
            }
          },
          style: 'destructive',
          text: 'Supprimer',
        },
      ],
    );
  }

  function handleSaveWeight() {
    const parsedWeight = Number(weight.replace(',', '.'));
    const cleanDate = weightDate.trim();

    if (!parsedWeight || parsedWeight <= 0) {
      Alert.alert('Poids requis', 'Saisissez votre poids actuel.');
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
      Alert.alert('Date invalide', 'Utilisez le format AAAA-MM-JJ.');
      return;
    }

    addGymWeightEntry({
      date: cleanDate,
      weight: parsedWeight,
    });
    setWeight('');
    setShowWeightPrompt(false);
  }

  return (
    <ScreenScaffold subtitle="Nutrition, objectifs journaliers et poids." title="Gym">
      <View style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.heroLabel}>Progression du jour</Text>
            <Text style={styles.heroAmount}>{todayAverage}%</Text>
          </View>
          <View style={styles.heroIcon}>
            <Ionicons color={colors.success} name="fitness-outline" size={28} />
          </View>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${Math.min(todayAverage, 100)}%` as DimensionValue }]} />
        </View>
        <Text style={styles.heroCopy}>
          {todayEntry && todayGoal
            ? 'Basée sur vos protéines, glucides et lipides du jour.'
            : 'Ajoutez vos objectifs et votre journée pour voir la progression.'}
        </Text>
      </View>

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

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Objectifs journaliers du mois</Text>
        <Text style={styles.cardMeta}>Ces objectifs se répètent chaque jour du mois choisi.</Text>
        <View style={styles.inputRow}>
          <TextInput
            keyboardType="decimal-pad"
            onChangeText={setGoalProtein}
            placeholder="Protéines"
            placeholderTextColor={colors.mutedText}
            style={styles.smallInput}
            value={goalProtein}
          />
          <TextInput
            keyboardType="decimal-pad"
            onChangeText={setGoalCarbs}
            placeholder="Glucides"
            placeholderTextColor={colors.mutedText}
            style={styles.smallInput}
            value={goalCarbs}
          />
          <TextInput
            keyboardType="decimal-pad"
            onChangeText={setGoalFat}
            placeholder="Lipides"
            placeholderTextColor={colors.mutedText}
            style={styles.smallInput}
            value={goalFat}
          />
        </View>
        <Pressable
          onPress={handleSaveGoal}
          style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
        >
          <Ionicons color={colors.background} name="save-outline" size={18} />
          <Text style={styles.primaryButtonText}>Enregistrer les objectifs</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.cardTitle}>Journée nutrition</Text>
            <Text style={styles.cardMeta}>Ajoutez une date, puis les trois lignes du jour.</Text>
          </View>
          <Pressable
            onPress={() => (showEntryForm && !editingEntryId ? setShowEntryForm(false) : startNewEntry())}
            style={styles.iconButton}
          >
            <Ionicons color={colors.background} name="add" size={22} />
          </Pressable>
        </View>

        {showEntryForm ? (
          <View style={styles.formBlock}>
            <Text style={styles.formTitle}>
              {editingEntryId ? 'Modifier la journée' : 'Nouvelle journée'}
            </Text>
            <TextInput
              autoCapitalize="none"
              maxLength={10}
              onChangeText={setEntryDate}
              placeholder="AAAA-MM-JJ"
              placeholderTextColor={colors.mutedText}
              style={styles.textInput}
              value={entryDate}
            />
            {(['protein', 'carbs', 'fat'] as MacroKey[]).map((macro) => (
              <View key={macro} style={styles.macroInputRow}>
                <Text style={styles.macroInputLabel}>{macroLabels[macro]}</Text>
                <TextInput
                  keyboardType="decimal-pad"
                  onChangeText={macro === 'protein' ? setProtein : macro === 'carbs' ? setCarbs : setFat}
                  placeholder="0 g"
                  placeholderTextColor={colors.mutedText}
                  style={styles.macroInput}
                  value={macro === 'protein' ? protein : macro === 'carbs' ? carbs : fat}
                />
              </View>
            ))}
            <View style={styles.macroInputRow}>
              <Text style={styles.macroInputLabel}>Poids (optionnel)</Text>
              <TextInput
                keyboardType="decimal-pad"
                onChangeText={setEntryWeight}
                placeholder="kg"
                placeholderTextColor={colors.mutedText}
                style={styles.macroInput}
                value={entryWeight}
              />
            </View>
            <Pressable
              onPress={handleSaveEntry}
              style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
            >
              <Ionicons color={colors.background} name="checkmark-circle" size={18} />
              <Text style={styles.primaryButtonText}>
                {editingEntryId ? 'Enregistrer les modifications' : 'Enregistrer la journée'}
              </Text>
            </Pressable>
            <Pressable
              onPress={resetEntryForm}
              style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed]}
            >
              <Text style={styles.cancelButtonText}>Annuler</Text>
            </Pressable>
          </View>
        ) : null}

        {monthGoal && todayEntry && getMonthKey(todayEntry.date) === selectedMonthKey ? (
          <View style={styles.todayBlock}>
            <Text style={styles.blockTitle}>Aujourd'hui</Text>
            <ProgressLine
              label="Protéines"
              percent={getPercent(todayEntry.protein, monthGoal.proteinTarget)}
              value={`${todayEntry.protein}g / ${monthGoal.proteinTarget}g`}
            />
            <ProgressLine
              label="Glucides"
              percent={getPercent(todayEntry.carbs, monthGoal.carbsTarget)}
              value={`${todayEntry.carbs}g / ${monthGoal.carbsTarget}g`}
            />
            <ProgressLine
              label="Lipides"
              percent={getPercent(todayEntry.fat, monthGoal.fatTarget)}
              value={`${todayEntry.fat}g / ${monthGoal.fatTarget}g`}
            />
          </View>
        ) : null}
      </View>

      {showWeightPrompt ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Poids actuel</Text>
          <Text style={styles.cardMeta}>Demande automatique après 7 jours ajoutés.</Text>
          <TextInput
            autoCapitalize="none"
            maxLength={10}
            onChangeText={setWeightDate}
            placeholder="AAAA-MM-JJ"
            placeholderTextColor={colors.mutedText}
            style={styles.textInput}
            value={weightDate}
          />
          <TextInput
            keyboardType="decimal-pad"
            onChangeText={setWeight}
            placeholder="Poids en kg"
            placeholderTextColor={colors.mutedText}
            style={styles.textInput}
            value={weight}
          />
          <Pressable
            onPress={handleSaveWeight}
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
          >
            <Ionicons color={colors.background} name="scale-outline" size={18} />
            <Text style={styles.primaryButtonText}>Enregistrer le poids</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Progression nutrition</Text>
        <View style={styles.chartBlock}>
          {(['protein', 'carbs', 'fat'] as MacroKey[]).map((macro) => (
            <ProgressLine
              key={macro}
              label={macroShortLabels[macro]}
              percent={nutritionAverage[macro]}
              value={`Moyenne ${nutritionAverage[macro]}%`}
            />
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.cardTitle}>Evolution du poids</Text>
            <Text style={styles.cardMeta}>{monthWeights.length} mesures ce mois.</Text>
          </View>
          <Pressable onPress={() => setShowWeightPrompt(true)} style={styles.secondaryButton}>
            <Ionicons color={colors.primary} name="add-outline" size={18} />
          </Pressable>
        </View>

        {weightChartValues.length > 0 ? (
          <View style={styles.weightChart}>
            {weightChartValues.map((entry) => {
              const height =
                maxWeight === minWeight
                  ? 64
                  : 32 + ((entry.weight - minWeight) / (maxWeight - minWeight)) * 82;

              return (
                <View key={entry.id} style={styles.weightColumn}>
                  <View style={[styles.weightBar, { height }]} />
                  <Text style={styles.weightValue}>{entry.weight}kg</Text>
                  <Text style={styles.weightDate}>{formatDateLabel(entry.date)}</Text>
                </View>
              );
            })}
          </View>
        ) : (
          <Text style={styles.emptyText}>Aucune mesure de poids pour ce mois.</Text>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Historique du mois</Text>
        {monthEntries.length > 0 ? (
          <View style={styles.entryList}>
            {monthEntries.map((entry) => {
              const weightForEntry = gymWeightEntries.find(
                (weightEntry) => weightEntry.date === entry.date,
              );

              return (
                <View key={entry.id} style={styles.entryRow}>
                  <View style={styles.entryIcon}>
                    <Ionicons color={colors.success} name="nutrition-outline" size={19} />
                  </View>
                  <View style={styles.entryDetails}>
                    <Text style={styles.entryTitle}>{formatDateLabel(entry.date)}</Text>
                    <Text style={styles.entryMeta}>
                      P {entry.protein}g / G {entry.carbs}g / L {entry.fat}g
                      {weightForEntry ? ` / Poids ${weightForEntry.weight}kg` : ''}
                    </Text>
                  </View>
                  <View style={styles.entryActions}>
                    <Pressable
                      onPress={() => startEditEntry(entry)}
                      style={({ pressed }) => [styles.entryActionButton, pressed && styles.pressed]}
                    >
                      <Ionicons color={colors.primary} name="create-outline" size={17} />
                    </Pressable>
                    <Pressable
                      onPress={() => confirmDeleteEntry(entry)}
                      style={({ pressed }) => [
                        styles.entryActionButton,
                        styles.entryDeleteButton,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Ionicons color={colors.danger} name="trash-outline" size={17} />
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          <Text style={styles.emptyText}>Aucune journée ajoutée pour ce mois.</Text>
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
    backgroundColor: colors.successMuted,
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
  monthControls: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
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
    backgroundColor: colors.glass,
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
  card: {
    backgroundColor: colors.glass,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 16,
    padding: 18,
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
    marginTop: 5,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  smallInput: {
    backgroundColor: colors.input,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.text,
    flex: 1,
    fontSize: 13,
    fontWeight: '800',
    paddingHorizontal: 10,
    paddingVertical: 13,
  },
  textInput: {
    backgroundColor: colors.input,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 8,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginTop: 14,
    minHeight: 50,
  },
  primaryButtonText: {
    color: colors.background,
    fontSize: 15,
    fontWeight: '900',
  },
  cancelButton: {
    alignItems: 'center',
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: 'center',
    marginTop: 10,
    minHeight: 46,
  },
  cancelButtonText: {
    color: colors.secondaryText,
    fontSize: 14,
    fontWeight: '900',
  },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: colors.primaryMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  iconButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 8,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  pressed: {
    opacity: 0.72,
  },
  formBlock: {
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 12,
  },
  formTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
    marginBottom: 2,
  },
  macroInputRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  macroInputLabel: {
    color: colors.text,
    flex: 1,
    fontSize: 14,
    fontWeight: '900',
  },
  macroInput: {
    backgroundColor: colors.input,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
    paddingHorizontal: 12,
    paddingVertical: 10,
    width: 92,
  },
  todayBlock: {
    marginTop: 16,
  },
  blockTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
    marginBottom: 12,
  },
  chartBlock: {
    gap: 14,
    marginTop: 14,
  },
  progressLine: {
    gap: 8,
  },
  progressTop: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
  },
  progressValue: {
    color: colors.secondaryText,
    fontSize: 12,
    fontWeight: '800',
  },
  progressTrack: {
    backgroundColor: colors.cardMuted,
    borderRadius: 8,
    height: 10,
    overflow: 'hidden',
  },
  progressFill: {
    backgroundColor: colors.success,
    borderRadius: 8,
    height: '100%',
  },
  weightChart: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: 10,
    minHeight: 154,
  },
  weightColumn: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-end',
  },
  weightBar: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    width: '100%',
  },
  weightValue: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '900',
    marginTop: 8,
  },
  weightDate: {
    color: colors.secondaryText,
    fontSize: 10,
    fontWeight: '800',
    marginTop: 3,
  },
  entryList: {
    gap: 12,
    marginTop: 14,
  },
  entryRow: {
    alignItems: 'center',
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    padding: 12,
  },
  entryIcon: {
    alignItems: 'center',
    backgroundColor: colors.successMuted,
    borderRadius: 8,
    height: 40,
    justifyContent: 'center',
    marginRight: 12,
    width: 40,
  },
  entryDetails: {
    flex: 1,
    paddingRight: 10,
  },
  entryTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
  entryMeta: {
    color: colors.secondaryText,
    fontSize: 12,
    marginTop: 4,
  },
  entryActions: {
    flexDirection: 'row',
    gap: 8,
  },
  entryActionButton: {
    alignItems: 'center',
    backgroundColor: colors.primaryMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  entryDeleteButton: {
    backgroundColor: colors.dangerMuted,
  },
  emptyText: {
    color: colors.secondaryText,
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 20,
    marginTop: 12,
    textAlign: 'center',
  },
});
