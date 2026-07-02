import { useMemo, useState } from 'react';

import { Ionicons } from '@expo/vector-icons';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ScreenScaffold } from '../components/ScreenScaffold';
import { useFinance } from '../constants/currency';
import { colors } from '../theme/colors';

export function DebtsScreen() {
  const {
    addDebt,
    debts,
    formatDateLabel,
    formatMoney,
    today,
    toggleDebtPaid,
    totalUnpaidDebts,
  } = useFinance();
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState(today);
  const [notes, setNotes] = useState('');

  const sortedDebts = useMemo(
    () =>
      [...debts].sort((first, second) => {
        if (first.status !== second.status) {
          return first.status === 'unpaid' ? -1 : 1;
        }

        return first.dueDate.localeCompare(second.dueDate);
      }),
    [debts],
  );
  const paidDebts = debts.filter((debt) => debt.status === 'paid');
  const unpaidDebts = debts.filter((debt) => debt.status === 'unpaid');
  const paidTotal = paidDebts.reduce((total, debt) => total + debt.amount, 0);

  function handleAddDebt() {
    const parsedAmount = Number(amount.replace(',', '.'));
    const cleanDueDate = dueDate.trim();

    if (!title.trim()) {
      Alert.alert('Titre requis', 'Ajoutez un titre pour cette dette.');
      return;
    }

    if (!parsedAmount || parsedAmount <= 0) {
      Alert.alert('Montant requis', 'Saisissez un montant positif en DT.');
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDueDate)) {
      Alert.alert('Date invalide', 'Utilisez le format AAAA-MM-JJ.');
      return;
    }

    addDebt({
      amount: parsedAmount,
      dueDate: cleanDueDate,
      notes: notes.trim(),
      title: title.trim(),
    });
    setTitle('');
    setAmount('');
    setDueDate(today);
    setNotes('');
  }

  return (
    <ScreenScaffold subtitle="Suivez les montants à payer et gardez l’historique." title="Dettes">
      <View style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.heroLabel}>Total impayé</Text>
            <Text style={styles.heroAmount}>{formatMoney(totalUnpaidDebts)}</Text>
          </View>
          <View style={styles.heroIcon}>
            <Ionicons color={colors.danger} name="alert-circle-outline" size={26} />
          </View>
        </View>
        <View style={styles.summaryGrid}>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>Actives</Text>
            <Text style={styles.dangerText}>{unpaidDebts.length}</Text>
          </View>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>Payées</Text>
            <Text style={styles.successText}>{paidDebts.length}</Text>
          </View>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>Historique</Text>
            <Text style={styles.primaryText}>{formatMoney(paidTotal)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Nouvelle dette</Text>
        <TextInput
          onChangeText={setTitle}
          placeholder="Ex: ami, facture, credit"
          placeholderTextColor={colors.mutedText}
          style={styles.textInput}
          value={title}
        />
        <View style={styles.inputWrap}>
          <Text style={styles.currencyMark}>DT</Text>
          <TextInput
            keyboardType="decimal-pad"
            onChangeText={setAmount}
            placeholder="Montant"
            placeholderTextColor={colors.mutedText}
            style={styles.amountInput}
            value={amount}
          />
        </View>
        <TextInput
          autoCapitalize="none"
          maxLength={10}
          onChangeText={setDueDate}
          placeholder="AAAA-MM-JJ"
          placeholderTextColor={colors.mutedText}
          style={styles.textInput}
          value={dueDate}
        />
        <TextInput
          onChangeText={setNotes}
          placeholder="Notes optionnelles"
          placeholderTextColor={colors.mutedText}
          style={styles.textInput}
          value={notes}
        />
        <Pressable
          onPress={handleAddDebt}
          style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
        >
          <Ionicons color={colors.background} name="add-circle" size={19} />
          <Text style={styles.primaryButtonText}>Ajouter la dette</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.cardTitle}>Historique</Text>
            <Text style={styles.cardMeta}>Touchez une ligne pour changer son statut.</Text>
          </View>
          <Ionicons color={colors.primary} name="list-outline" size={22} />
        </View>

        {sortedDebts.length > 0 ? (
          <View style={styles.debtList}>
            {sortedDebts.map((debt) => {
              const isPaid = debt.status === 'paid';

              return (
                <Pressable
                  key={debt.id}
                  onPress={() => toggleDebtPaid(debt.id)}
                  style={[styles.debtRow, isPaid && styles.debtRowPaid]}
                >
                  <View style={[styles.checkBox, isPaid && styles.checkBoxPaid]}>
                    {isPaid ? (
                      <Ionicons color={colors.background} name="checkmark" size={16} />
                    ) : null}
                  </View>
                  <View style={styles.debtDetails}>
                    <Text style={styles.debtTitle}>{debt.title}</Text>
                    <Text style={styles.debtMeta}>
                      Échéance {formatDateLabel(debt.dueDate)}
                      {debt.notes ? ` - ${debt.notes}` : ''}
                    </Text>
                    <Text style={[styles.statusPill, isPaid ? styles.paidPill : styles.unpaidPill]}>
                      {isPaid ? 'Payée' : 'Impayée'}
                    </Text>
                  </View>
                  <Text style={isPaid ? styles.successText : styles.dangerText}>
                    {formatMoney(debt.amount)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons color={colors.primary} name="shield-checkmark-outline" size={30} />
            <Text style={styles.emptyTitle}>Aucune dette</Text>
            <Text style={styles.emptyText}>Vos dettes apparaîtront ici avec leur historique.</Text>
          </View>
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
    fontSize: 34,
    fontWeight: '900',
    marginTop: 6,
  },
  heroIcon: {
    alignItems: 'center',
    backgroundColor: colors.dangerMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    height: 54,
    justifyContent: 'center',
    width: 54,
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  summaryTile: {
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    padding: 12,
  },
  summaryLabel: {
    color: colors.secondaryText,
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 7,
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
    marginTop: 4,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  textInput: {
    backgroundColor: colors.input,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  inputWrap: {
    alignItems: 'center',
    backgroundColor: colors.input,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    marginTop: 12,
    paddingHorizontal: 14,
  },
  currencyMark: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '900',
    marginRight: 10,
  },
  amountInput: {
    color: colors.text,
    flex: 1,
    fontSize: 15,
    fontWeight: '800',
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
  pressed: {
    opacity: 0.72,
  },
  debtList: {
    gap: 12,
  },
  debtRow: {
    alignItems: 'center',
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    padding: 12,
  },
  debtRowPaid: {
    opacity: 0.78,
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
  checkBoxPaid: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  debtDetails: {
    flex: 1,
    paddingRight: 10,
  },
  debtTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
  debtMeta: {
    color: colors.secondaryText,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 3,
  },
  statusPill: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    fontSize: 11,
    fontWeight: '900',
    marginTop: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  paidPill: {
    backgroundColor: colors.successMuted,
    color: colors.success,
  },
  unpaidPill: {
    backgroundColor: colors.dangerMuted,
    color: colors.danger,
  },
  emptyState: {
    alignItems: 'center',
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 24,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
    marginTop: 12,
  },
  emptyText: {
    color: colors.secondaryText,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
    textAlign: 'center',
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
  primaryText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '900',
  },
});
