import { useEffect, useMemo, useState } from 'react';

import { Ionicons } from '@expo/vector-icons';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ScreenScaffold } from '../components/ScreenScaffold';
import {
  BASE_CURRENCY,
  CURRENCY_NAME,
  CURRENCY_SYMBOL,
  useFinance,
  type FixedExpenseCategory,
} from '../constants/currency';
import { colors } from '../theme/colors';

const categoryLabels: Record<FixedExpenseCategory, string> = {
  debt: 'Dette',
  internet: 'Internet',
  other: 'Autre',
  phone: 'Téléphone',
  rent: 'Loyer',
  subscriptions: 'Abonnements',
  transport: 'Transport',
};

export function SettingsScreen() {
  const {
    availableMonthKeys,
    clearLocalData,
    createFixedExpenseMonth,
    currentMonthKey,
    fixedExpenseCategories,
    fixedExpenseMonths,
    formatDateLabel,
    formatMoney,
    formatMonthLabel,
    getFixedExpensesForMonth,
    addFixedExpense,
    toggleFixedExpensePaid,
    transactions,
    savingsGoals,
  } = useFinance();
  const [selectedMonthKey, setSelectedMonthKey] = useState(currentMonthKey);
  const [newMonthKey, setNewMonthKey] = useState(currentMonthKey);
  const [expenseName, setExpenseName] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDueDate, setExpenseDueDate] = useState(`${currentMonthKey}-01`);
  const [expenseCategory, setExpenseCategory] = useState<FixedExpenseCategory>('rent');

  const monthOptions = useMemo(() => {
    return Array.from(new Set([currentMonthKey, ...fixedExpenseMonths, ...availableMonthKeys])).sort(
      (first, second) => second.localeCompare(first),
    );
  }, [availableMonthKeys, currentMonthKey, fixedExpenseMonths]);
  const monthSummaries = useMemo(
    () =>
      monthOptions.map((monthKey) => {
        const expenses = getFixedExpensesForMonth(monthKey);
        const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
        const paid = expenses
          .filter((expense) => expense.paid)
          .reduce((sum, expense) => sum + expense.amount, 0);
        const isPaid = expenses.length > 0 && expenses.every((expense) => expense.paid);

        return {
          expenseCount: expenses.length,
          isPaid,
          monthKey,
          paid,
          remaining: total - paid,
          total,
        };
      }),
    [getFixedExpensesForMonth, monthOptions],
  );
  const unpaidMonthSummaries = monthSummaries.filter((month) => !month.isPaid);
  const paidMonthSummaries = monthSummaries.filter((month) => month.isPaid);
  const fixedExpenses = getFixedExpensesForMonth(selectedMonthKey);
  const totalFixed = fixedExpenses.reduce((total, expense) => total + expense.amount, 0);
  const paidFixed = fixedExpenses
    .filter((expense) => expense.paid)
    .reduce((total, expense) => total + expense.amount, 0);
  const remainingFixed = totalFixed - paidFixed;
  useEffect(() => {
    setExpenseDueDate(`${selectedMonthKey}-01`);
  }, [selectedMonthKey]);

  function handleCreateMonth() {
    const cleanMonth = newMonthKey.trim();

    if (!/^\d{4}-\d{2}$/.test(cleanMonth)) {
      Alert.alert('Mois invalide', 'Utilisez le format AAAA-MM, par exemple 2026-07.');
      return;
    }

    createFixedExpenseMonth(cleanMonth);
    setSelectedMonthKey(cleanMonth);
  }

  function handleAddFixedExpense() {
    const amount = Number(expenseAmount.replace(',', '.'));
    const cleanDueDate = expenseDueDate.trim();

    if (!expenseName.trim()) {
      Alert.alert('Nom requis', 'Saisissez le nom de la dépense fixe.');
      return;
    }

    if (!amount || amount <= 0) {
      Alert.alert('Montant requis', 'Saisissez un montant positif en DT.');
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDueDate)) {
      Alert.alert('Date invalide', 'Utilisez le format AAAA-MM-JJ.');
      return;
    }

    addFixedExpense({
      amount,
      category: expenseCategory,
      dueDate: cleanDueDate,
      monthKey: selectedMonthKey,
      name: expenseName.trim(),
    });
    setExpenseName('');
    setExpenseAmount('');
  }

  function confirmClearData() {
    Alert.alert('Effacer les données', 'Supprimer toutes les données stockées sur ce téléphone ?', [
      {
        style: 'cancel',
        text: 'Annuler',
      },
      {
        onPress: clearLocalData,
        style: 'destructive',
        text: 'Effacer',
      },
    ]);
  }

  return (
    <ScreenScaffold subtitle="Dépenses fixes, données locales et informations." title="Mensualité">
      <View style={styles.profileCard}>
        <View style={styles.profileIcon}>
          <Ionicons color={colors.primary} name="diamond-outline" size={28} />
        </View>
        <View style={styles.profileContent}>
          <Text style={styles.profileTitle}>Hamma Journey</Text>
          <Text style={styles.profileMeta}>
            Données permanentes avec AsyncStorage sur votre téléphone.
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.cardTitle}>Dépenses fixes mensuelles</Text>
            <Text style={styles.cardMeta}>{formatMonthLabel(selectedMonthKey)}</Text>
          </View>
          <View style={styles.sectionIcon}>
            <Ionicons color={colors.gold} name="calendar-outline" size={21} />
          </View>
        </View>

        <Text style={styles.monthGroupTitle}>Mois à payer</Text>
        <View style={styles.monthSelector}>
          {unpaidMonthSummaries.map((month) => {
            const isSelected = month.monthKey === selectedMonthKey;

            return (
              <Pressable
                key={month.monthKey}
                onPress={() => setSelectedMonthKey(month.monthKey)}
                style={[styles.monthChip, isSelected && styles.monthChipActive]}
              >
                <Text style={[styles.monthChipText, isSelected && styles.monthChipTextActive]}>
                  {formatMonthLabel(month.monthKey)}
                </Text>
                <Text style={styles.monthChipMeta}>{formatMoney(month.remaining)} restant</Text>
              </Pressable>
            );
          })}
        </View>

        {paidMonthSummaries.length > 0 ? (
          <View style={styles.paidMonthsBox}>
            <Text style={styles.monthGroupTitle}>Mois payés</Text>
            <View style={styles.monthSelector}>
              {paidMonthSummaries.map((month) => {
                const isSelected = month.monthKey === selectedMonthKey;

                return (
                  <Pressable
                    key={month.monthKey}
                    onPress={() => setSelectedMonthKey(month.monthKey)}
                    style={[styles.monthChip, styles.monthChipPaid, isSelected && styles.monthChipActive]}
                  >
                    <Text style={[styles.monthChipText, isSelected && styles.monthChipTextActive]}>
                      {formatMonthLabel(month.monthKey)}
                    </Text>
                    <Text style={styles.monthChipMeta}>{formatMoney(month.total)} payés</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        <Text style={styles.label}>Créer un mois</Text>
        <View style={styles.inlineForm}>
          <TextInput
            autoCapitalize="none"
            maxLength={7}
            onChangeText={setNewMonthKey}
            placeholder="AAAA-MM"
            placeholderTextColor={colors.mutedText}
            style={[styles.textInput, styles.inlineInput]}
            value={newMonthKey}
          />
          <Pressable onPress={handleCreateMonth} style={styles.smallButton}>
            <Ionicons color={colors.background} name="add" size={20} />
          </Pressable>
        </View>

        <View style={styles.totalGrid}>
          <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.primaryText}>{formatMoney(totalFixed)}</Text>
          </View>
          <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>Payé</Text>
            <Text style={styles.successText}>{formatMoney(paidFixed)}</Text>
          </View>
          <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>Restant</Text>
            <Text style={styles.dangerText}>{formatMoney(remainingFixed)}</Text>
          </View>
        </View>

        {fixedExpenses.length > 0 ? (
          <View style={styles.fixedList}>
            {fixedExpenses.map((expense) => (
              <Pressable
                key={expense.id}
                onPress={() => toggleFixedExpensePaid(expense.id)}
                style={[styles.fixedRow, expense.paid && styles.fixedRowPaid]}
              >
                <View style={[styles.checkBox, expense.paid && styles.checkBoxPaid]}>
                  {expense.paid ? (
                    <Ionicons color={colors.background} name="checkmark" size={16} />
                  ) : null}
                </View>
                <View style={styles.fixedDetails}>
                  <Text style={styles.fixedTitle}>{expense.name}</Text>
                  <Text style={styles.fixedMeta}>
                    {categoryLabels[expense.category]} - Échéance {formatDateLabel(expense.dueDate)}
                  </Text>
                </View>
                <Text style={expense.paid ? styles.successText : styles.goldText}>
                  {formatMoney(expense.amount)}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <Text style={styles.emptyText}>Aucune dépense fixe pour ce mois.</Text>
        )}

        <Text style={styles.label}>Ajouter une dépense fixe</Text>
        <TextInput
          onChangeText={setExpenseName}
          placeholder="Ex: loyer, internet, téléphone"
          placeholderTextColor={colors.mutedText}
          style={styles.textInput}
          value={expenseName}
        />
        <View style={styles.inputWrap}>
          <Text style={styles.currencyMark}>DT</Text>
          <TextInput
            keyboardType="decimal-pad"
            onChangeText={setExpenseAmount}
            placeholder="Montant"
            placeholderTextColor={colors.mutedText}
            style={styles.amountInput}
            value={expenseAmount}
          />
        </View>
        <TextInput
          autoCapitalize="none"
          maxLength={10}
          onChangeText={setExpenseDueDate}
          placeholder="AAAA-MM-JJ"
          placeholderTextColor={colors.mutedText}
          style={styles.textInput}
          value={expenseDueDate}
        />
        <View style={styles.categoryGrid}>
          {fixedExpenseCategories.map((category) => {
            const isSelected = category === expenseCategory;

            return (
              <Pressable
                key={category}
                onPress={() => setExpenseCategory(category)}
                style={[styles.categoryChip, isSelected && styles.categoryChipActive]}
              >
                <Text style={[styles.categoryText, isSelected && styles.categoryTextActive]}>
                  {categoryLabels[category]}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Pressable
          onPress={handleAddFixedExpense}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Ionicons color={colors.background} name="add-circle" size={19} />
          <Text style={styles.buttonText}>Ajouter la dépense</Text>
        </Pressable>
      </View>

      <View style={styles.infoGrid}>
        <View style={styles.infoCard}>
          <Text style={styles.totalLabel}>Transactions</Text>
          <Text style={styles.infoValue}>{transactions.length}</Text>
        </View>
        <View style={styles.infoCard}>
          <Text style={styles.totalLabel}>Objectifs</Text>
          <Text style={styles.infoValue}>{savingsGoals.length}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Devise</Text>
        <Text style={styles.cardMeta}>
          {CURRENCY_NAME} - {BASE_CURRENCY} / {CURRENCY_SYMBOL}
        </Text>
      </View>

      <Pressable
        onPress={confirmClearData}
        style={({ pressed }) => [styles.clearButton, pressed && styles.pressed]}
      >
        <Ionicons color={colors.danger} name="trash-outline" size={20} />
          <Text style={styles.clearButtonText}>Effacer les données locales</Text>
      </Pressable>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    alignItems: 'center',
    backgroundColor: colors.glassStrong,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    marginBottom: 16,
    padding: 18,
  },
  profileIcon: {
    alignItems: 'center',
    backgroundColor: colors.primaryMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    height: 58,
    justifyContent: 'center',
    marginRight: 14,
    width: 58,
  },
  profileContent: {
    flex: 1,
  },
  profileTitle: {
    color: colors.text,
    fontSize: 21,
    fontWeight: '900',
  },
  profileMeta: {
    color: colors.secondaryText,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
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
    marginBottom: 16,
  },
  sectionIcon: {
    alignItems: 'center',
    backgroundColor: colors.goldMuted,
    borderRadius: 8,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  debtIcon: {
    alignItems: 'center',
    backgroundColor: colors.dangerMuted,
    borderRadius: 8,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  cardMeta: {
    color: colors.secondaryText,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
  monthSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  monthGroupTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
    marginBottom: 10,
  },
  paidMonthsBox: {
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 16,
    padding: 12,
  },
  monthChip: {
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  monthChipPaid: {
    backgroundColor: colors.successMuted,
  },
  monthChipActive: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.primary,
  },
  monthChipText: {
    color: colors.secondaryText,
    fontSize: 12,
    fontWeight: '800',
  },
  monthChipTextActive: {
    color: colors.text,
  },
  monthChipMeta: {
    color: colors.secondaryText,
    fontSize: 10,
    fontWeight: '800',
    marginTop: 4,
  },
  label: {
    color: colors.secondaryText,
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 10,
    marginTop: 16,
    textTransform: 'uppercase',
  },
  inlineForm: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  inlineInput: {
    flex: 1,
    marginTop: 0,
  },
  smallButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 8,
    height: 54,
    justifyContent: 'center',
    width: 54,
  },
  totalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 16,
  },
  totalCard: {
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexBasis: '30%',
    flexGrow: 1,
    padding: 12,
  },
  totalLabel: {
    color: colors.secondaryText,
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 6,
  },
  fixedList: {
    gap: 12,
    marginTop: 16,
  },
  fixedRow: {
    alignItems: 'center',
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    padding: 12,
  },
  fixedRowPaid: {
    borderColor: colors.success,
  },
  checkBox: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 7,
    borderWidth: StyleSheet.hairlineWidth,
    height: 28,
    justifyContent: 'center',
    marginRight: 12,
    width: 28,
  },
  checkBoxPaid: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  fixedDetails: {
    flex: 1,
    paddingRight: 8,
  },
  fixedTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
  fixedMeta: {
    color: colors.secondaryText,
    fontSize: 12,
    marginTop: 3,
  },
  emptyText: {
    color: colors.secondaryText,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 12,
    textAlign: 'center',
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
  amountInput: {
    color: colors.text,
    flex: 1,
    fontSize: 18,
    fontWeight: '800',
    minHeight: 56,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 12,
  },
  categoryChip: {
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  categoryChipActive: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.primary,
  },
  categoryText: {
    color: colors.secondaryText,
    fontSize: 13,
    fontWeight: '800',
  },
  categoryTextActive: {
    color: colors.text,
  },
  button: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 8,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginTop: 16,
    minHeight: 56,
  },
  buttonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: '900',
  },
  pressed: {
    opacity: 0.78,
  },
  infoGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  infoCard: {
    backgroundColor: colors.glass,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    padding: 16,
  },
  infoValue: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '900',
  },
  clearButton: {
    alignItems: 'center',
    backgroundColor: colors.dangerMuted,
    borderColor: colors.danger,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginBottom: 16,
    minHeight: 56,
  },
  clearButtonText: {
    color: colors.danger,
    fontSize: 16,
    fontWeight: '900',
  },
  primaryText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '900',
  },
  successText: {
    color: colors.success,
    fontSize: 14,
    fontWeight: '900',
  },
  dangerText: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: '900',
  },
  goldText: {
    color: colors.gold,
    fontSize: 14,
    fontWeight: '900',
  },
});
