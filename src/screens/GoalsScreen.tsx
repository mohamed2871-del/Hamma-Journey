import { useEffect, useMemo, useState } from 'react';

import { Ionicons } from '@expo/vector-icons';
import { Alert, Pressable, StyleSheet, Text, TextInput, View, type DimensionValue } from 'react-native';

import { ScreenScaffold } from '../components/ScreenScaffold';
import { useFinance } from '../constants/currency';
import { colors } from '../theme/colors';

export function GoalsScreen() {
  const {
    addSavingsDeposit,
    createSavingsGoal,
    formatDateLabel,
    formatMoney,
    getSavingsDepositsForGoal,
    goalAmount,
    goalProgress,
    savedAmount,
    savingsGoals,
    today,
    updateSavingsGoalTarget,
  } = useFinance();
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [depositAmount, setDepositAmount] = useState('');
  const [depositNote, setDepositNote] = useState('');
  const [depositDate, setDepositDate] = useState(today);
  const [targetEdit, setTargetEdit] = useState('');

  const selectedGoal = useMemo(
    () => savingsGoals.find((goal) => goal.id === selectedGoalId) ?? savingsGoals[0],
    [savingsGoals, selectedGoalId],
  );
  const selectedDeposits = selectedGoal ? getSavingsDepositsForGoal(selectedGoal.id) : [];
  const selectedSaved = selectedDeposits.reduce((total, deposit) => total + deposit.amount, 0);
  const selectedProgress =
    selectedGoal && selectedGoal.targetAmount > 0
      ? Math.min(selectedSaved / selectedGoal.targetAmount, 1)
      : 0;
  const selectedWidth = `${selectedProgress * 100}%` as DimensionValue;
  const globalWidth = `${goalProgress * 100}%` as DimensionValue;

  useEffect(() => {
    if (!selectedGoal && savingsGoals.length > 0) {
      setSelectedGoalId(savingsGoals[0].id);
    }

    if (selectedGoal) {
      setSelectedGoalId(selectedGoal.id);
      setTargetEdit(String(selectedGoal.targetAmount));
    }
  }, [savingsGoals, selectedGoal]);

  function handleCreateGoal() {
    const amount = Number(goalTarget.replace(',', '.'));

    if (!goalName.trim()) {
      Alert.alert('Nom requis', 'Donnez un nom à votre objectif.');
      return;
    }

    if (!amount || amount <= 0) {
      Alert.alert('Montant requis', 'Saisissez un objectif positif en DT.');
      return;
    }

    createSavingsGoal({
      name: goalName.trim(),
      targetAmount: amount,
    });
    setGoalName('');
    setGoalTarget('');
  }

  function handleAddDeposit() {
    const amount = Number(depositAmount.replace(',', '.'));
    const cleanDate = depositDate.trim();
    const isValidDate = /^\d{4}-\d{2}-\d{2}$/.test(cleanDate);

    if (!selectedGoal) {
      Alert.alert('Objectif requis', 'Créez un objectif avant d’ajouter une épargne.');
      return;
    }

    if (!amount || amount <= 0) {
      Alert.alert('Montant requis', 'Saisissez un montant positif en DT.');
      return;
    }

    if (!isValidDate) {
      Alert.alert('Date invalide', 'Utilisez le format AAAA-MM-JJ.');
      return;
    }

    addSavingsDeposit({
      amount,
      date: cleanDate,
      goalId: selectedGoal.id,
      note: depositNote.trim() || 'Dépôt épargne',
    });
    setDepositAmount('');
    setDepositNote('');
    setDepositDate(today);
  }

  function handleUpdateTarget() {
    const amount = Number(targetEdit.replace(',', '.'));

    if (!selectedGoal) {
      return;
    }

    if (!amount || amount <= 0) {
      Alert.alert('Montant requis', 'Saisissez un objectif positif en DT.');
      return;
    }

    updateSavingsGoalTarget(selectedGoal.id, amount);
  }

  return (
    <ScreenScaffold subtitle="Créez vos objectifs et ajoutez vos montants épargnés." title="Épargne">
      <View style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View style={styles.heroIcon}>
            <Ionicons color={colors.success} name="trophy-outline" size={28} />
          </View>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>{Math.round(goalProgress * 100)}%</Text>
          </View>
        </View>
        <Text style={styles.heroLabel}>Progression totale</Text>
        <Text style={styles.heroAmount}>{formatMoney(savedAmount)}</Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: globalWidth }]} />
        </View>
        <Text style={styles.heroCopy}>
          Objectifs : {formatMoney(goalAmount)}. Montants épargnés : {formatMoney(savedAmount)}.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Nouvel objectif</Text>
        <TextInput
          onChangeText={setGoalName}
          placeholder="Ex: Voyage, urgence, maison"
          placeholderTextColor={colors.mutedText}
          style={styles.textInput}
          value={goalName}
        />
        <View style={styles.inputWrap}>
          <Text style={styles.currencyMark}>DT</Text>
          <TextInput
            keyboardType="decimal-pad"
            onChangeText={setGoalTarget}
            placeholder="Montant cible"
            placeholderTextColor={colors.mutedText}
            style={styles.input}
            value={goalTarget}
          />
        </View>
        <Pressable
          onPress={handleCreateGoal}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Ionicons color={colors.background} name="add-circle" size={19} />
          <Text style={styles.buttonText}>Créer l’objectif</Text>
        </Pressable>
      </View>

      {savingsGoals.length > 0 ? (
        <>
          <View style={styles.goalSelector}>
            {savingsGoals.map((goal) => {
              const isSelected = goal.id === selectedGoal?.id;

              return (
                <Pressable
                  key={goal.id}
                  onPress={() => setSelectedGoalId(goal.id)}
                  style={[styles.goalChip, isSelected && styles.goalChipActive]}
                >
                  <Text style={[styles.goalChipText, isSelected && styles.goalChipTextActive]}>
                    {goal.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {selectedGoal ? (
            <View style={styles.card}>
              <View style={styles.sectionHeader}>
                <View>
                  <Text style={styles.cardTitle}>{selectedGoal.name}</Text>
                  <Text style={styles.cardMeta}>
                    {Math.round(selectedProgress * 100)}% - {formatMoney(selectedSaved)} /{' '}
                    {formatMoney(selectedGoal.targetAmount)}
                  </Text>
                </View>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: selectedWidth }]} />
              </View>

              <Text style={styles.label}>Modifier la cible</Text>
              <View style={styles.inputWrap}>
                <Text style={styles.currencyMark}>DT</Text>
                <TextInput
                  keyboardType="decimal-pad"
                  onChangeText={setTargetEdit}
                  placeholder="Objectif"
                  placeholderTextColor={colors.mutedText}
                  style={styles.input}
                  value={targetEdit}
                />
              </View>
              <Pressable
                onPress={handleUpdateTarget}
                style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
              >
                <Text style={styles.secondaryButtonText}>Mettre a jour</Text>
              </Pressable>

              <Text style={styles.label}>Ajouter une épargne</Text>
              <View style={styles.inputWrap}>
                <Text style={styles.currencyMark}>DT</Text>
                <TextInput
                  keyboardType="decimal-pad"
                  onChangeText={setDepositAmount}
                  placeholder="Montant"
                  placeholderTextColor={colors.mutedText}
                  style={styles.input}
                  value={depositAmount}
                />
              </View>
              <TextInput
                onChangeText={setDepositNote}
                placeholder="Note optionnelle"
                placeholderTextColor={colors.mutedText}
                style={styles.textInput}
                value={depositNote}
              />
              <TextInput
                autoCapitalize="none"
                maxLength={10}
                onChangeText={setDepositDate}
                placeholder="AAAA-MM-JJ"
                placeholderTextColor={colors.mutedText}
                style={styles.textInput}
                value={depositDate}
              />
              <Pressable
                onPress={handleAddDeposit}
                style={({ pressed }) => [styles.button, pressed && styles.pressed]}
              >
                <Ionicons color={colors.background} name="wallet" size={19} />
                <Text style={styles.buttonText}>Ajouter l’épargne</Text>
              </Pressable>

              <View style={styles.historyBlock}>
                <Text style={styles.cardTitle}>Historique épargne</Text>
                {selectedDeposits.length > 0 ? (
                  <View style={styles.historyList}>
                    {selectedDeposits.map((deposit) => (
                      <View key={deposit.id} style={styles.historyRow}>
                        <View style={styles.historyIcon}>
                          <Ionicons color={colors.gold} name="add-outline" size={18} />
                        </View>
                        <View style={styles.historyDetails}>
                          <Text style={styles.historyTitle}>{deposit.note || 'Dépôt'}</Text>
                          <Text style={styles.historyMeta}>{formatDateLabel(deposit.date)}</Text>
                        </View>
                        <Text style={styles.goldText}>{formatMoney(deposit.amount)}</Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={styles.emptyText}>Aucun dépôt pour cet objectif.</Text>
                )}
              </View>
            </View>
          ) : null}
        </>
      ) : (
        <View style={styles.emptyCard}>
          <Ionicons color={colors.primary} name="flag-outline" size={30} />
          <Text style={styles.emptyTitle}>Aucun objectif d’épargne</Text>
          <Text style={styles.emptyText}>Créez votre premier objectif pour commencer.</Text>
        </View>
      )}
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: colors.glassStrong,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    elevation: 24,
    marginBottom: 16,
    padding: 22,
    shadowColor: colors.shadow,
    shadowOffset: {
      height: 18,
      width: 0,
    },
    shadowOpacity: 0.48,
    shadowRadius: 30,
  },
  heroTop: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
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
  heroBadge: {
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  heroBadgeText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '900',
  },
  heroLabel: {
    color: colors.secondaryText,
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 8,
  },
  heroAmount: {
    color: colors.text,
    fontSize: 40,
    fontWeight: '900',
    marginBottom: 20,
  },
  progressTrack: {
    backgroundColor: colors.cardMuted,
    borderRadius: 8,
    height: 12,
    overflow: 'hidden',
  },
  progressFill: {
    backgroundColor: colors.success,
    borderRadius: 8,
    height: '100%',
  },
  heroCopy: {
    color: colors.secondaryText,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 14,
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
    fontSize: 20,
    fontWeight: '900',
  },
  cardMeta: {
    color: colors.secondaryText,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  label: {
    color: colors.secondaryText,
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 10,
    marginTop: 18,
    textTransform: 'uppercase',
  },
  inputWrap: {
    alignItems: 'center',
    backgroundColor: colors.input,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    marginTop: 12,
    paddingHorizontal: 15,
  },
  currencyMark: {
    color: colors.primary,
    fontSize: 17,
    fontWeight: '900',
    marginRight: 10,
  },
  input: {
    color: colors.text,
    flex: 1,
    fontSize: 18,
    fontWeight: '800',
    minHeight: 56,
  },
  textInput: {
    backgroundColor: colors.input,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 12,
    minHeight: 54,
    paddingHorizontal: 14,
  },
  button: {
    alignItems: 'center',
    backgroundColor: colors.success,
    borderRadius: 8,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginTop: 16,
    minHeight: 56,
  },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: 'center',
    marginTop: 12,
    minHeight: 48,
  },
  buttonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: '900',
  },
  secondaryButtonText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '900',
  },
  pressed: {
    opacity: 0.78,
  },
  goalSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  goalChip: {
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  goalChipActive: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.primary,
  },
  goalChipText: {
    color: colors.secondaryText,
    fontSize: 14,
    fontWeight: '800',
  },
  goalChipTextActive: {
    color: colors.text,
  },
  historyBlock: {
    marginTop: 22,
  },
  historyList: {
    gap: 14,
    marginTop: 14,
  },
  historyRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  historyIcon: {
    alignItems: 'center',
    backgroundColor: colors.goldMuted,
    borderRadius: 8,
    height: 42,
    justifyContent: 'center',
    marginRight: 12,
    width: 42,
  },
  historyDetails: {
    flex: 1,
    paddingRight: 8,
  },
  historyTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
  historyMeta: {
    color: colors.secondaryText,
    fontSize: 12,
    marginTop: 3,
  },
  goldText: {
    color: colors.gold,
    fontSize: 14,
    fontWeight: '900',
  },
  emptyCard: {
    alignItems: 'center',
    backgroundColor: colors.glass,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 10,
    padding: 24,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  emptyText: {
    color: colors.secondaryText,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },
});
